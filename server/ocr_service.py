import pytesseract
from pdf2image import convert_from_bytes
from PIL import Image
import cv2
import numpy as np
import io
import os
from typing import List, Optional
import logging

# Configure pytesseract path for different systems
# Detect the system and set appropriate path
import platform
import shutil

def get_tesseract_path():
    """Auto-detect tesseract path based on system"""
    # Check if tesseract is in PATH
    tesseract_cmd = shutil.which('tesseract')
    if tesseract_cmd:
        return tesseract_cmd
    
    system = platform.system().lower()
    if system == 'darwin':  # macOS
        possible_paths = [
            '/opt/homebrew/bin/tesseract',
            '/usr/local/bin/tesseract',
            '/opt/local/bin/tesseract'
        ]
    elif system == 'linux':
        possible_paths = [
            '/usr/bin/tesseract',
            '/usr/local/bin/tesseract'
        ]
    elif system == 'windows':
        possible_paths = [
            r'C:\Program Files\Tesseract-OCR\tesseract.exe',
            r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe'
        ]
    else:
        possible_paths = []
    
    for path in possible_paths:
        if os.path.exists(path):
            return path
    
    return 'tesseract'  # Fallback to default

# Set tesseract command path
pytesseract.pytesseract.tesseract_cmd = get_tesseract_path()

class OCRService:
    """Service for extracting text from PDFs using OCR"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        
    def preprocess_image(self, image: Image.Image) -> Image.Image:
        """Preprocess image for better OCR results"""
        try:
            # Convert PIL image to OpenCV format
            opencv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            
            # Convert to grayscale
            gray = cv2.cvtColor(opencv_image, cv2.COLOR_BGR2GRAY)
            
            # Apply noise reduction
            denoised = cv2.medianBlur(gray, 3)
            
            # Apply thresholding to get binary image
            _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            
            # Convert back to PIL Image
            return Image.fromarray(thresh)
        except Exception as e:
            self.logger.warning(f"Image preprocessing failed, using original: {e}")
            return image
    
    def extract_text_from_pdf_bytes(self, pdf_bytes: bytes) -> str:
        """Extract text from PDF bytes using OCR"""
        try:
            # Convert PDF pages to images
            images = convert_from_bytes(
                pdf_bytes,
                dpi=300,  # Higher DPI for better quality
                fmt='jpeg'
            )
            
            extracted_text = ""
            
            for page_num, image in enumerate(images):
                self.logger.info(f"Processing page {page_num + 1}/{len(images)}")
                
                # Preprocess image for better OCR
                processed_image = self.preprocess_image(image)
                
                # Extract text using Tesseract with optimized config
                page_text = pytesseract.image_to_string(
                    processed_image,
                    config='--oem 3 --psm 6 -l eng'  # Optimized for document text
                )
                
                extracted_text += f"\n--- Page {page_num + 1} ---\n"
                extracted_text += page_text.strip()
                extracted_text += "\n\n"
            
            return extracted_text.strip()
            
        except Exception as e:
            self.logger.error(f"Error extracting text from PDF: {str(e)}")
            raise Exception(f"OCR processing failed: {str(e)}")
    
    def validate_pdf(self, pdf_bytes: bytes) -> bool:
        """Validate if the uploaded file is a valid PDF"""
        try:
            # Check PDF header
            if not pdf_bytes.startswith(b'%PDF'):
                return False
            
            # Try to convert first page to verify it's readable
            images = convert_from_bytes(pdf_bytes, first_page=1, last_page=1)
            return len(images) > 0
            
        except Exception:
            return False

# Create OCR service instance
ocr_service = OCRService()
