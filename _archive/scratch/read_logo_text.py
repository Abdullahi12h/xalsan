import easyocr

def read_text():
    print("Initializing EasyOCR reader...")
    reader = easyocr.Reader(['en', 'so']) # English and Somali
    
    print("Reading text from public/logo_original.png...")
    result = reader.readtext('public/logo_original.png')
    
    print("\n--- OCR Results from Original Logo ---")
    for (bbox, text, prob) in result:
        print(f"Text: '{text}' (Confidence: {prob:.4f})")

    print("\nReading text from public/logo_text_only.png...")
    result_cropped = reader.readtext('public/logo_text_only.png')
    
    print("\n--- OCR Results from Cropped Logo Text ---")
    for (bbox, text, prob) in result_cropped:
        print(f"Text: '{text}' (Confidence: {prob:.4f})")

if __name__ == '__main__':
    read_text()
