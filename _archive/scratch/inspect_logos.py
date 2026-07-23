import cv2

def inspect_logos():
    img_current = cv2.imread('public/logo.png', cv2.IMREAD_UNCHANGED)
    img_orig = cv2.imread('public/logo_original.png', cv2.IMREAD_UNCHANGED)
    
    if img_current is not None:
        print(f"Current logo shape: {img_current.shape}")
    else:
        print("Could not load current logo")
        
    if img_orig is not None:
        print(f"Original logo shape: {img_orig.shape}")
    else:
        print("Could not load original logo")

if __name__ == '__main__':
    inspect_logos()
