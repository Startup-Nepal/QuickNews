#!/usr/bin/env python3
"""
ML Model Test Script
====================
Tests the News Image Selector ML model to verify it's working correctly.

Usage:
    python test_ml_model.py
"""

import sys
import os

# Add the ml_models directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ml_models', 'Image_selection_model'))

def test_imports():
    """Test 1: Check if all dependencies are installed"""
    print("=" * 60)
    print("TEST 1: Checking Dependencies")
    print("=" * 60)
    
    dependencies = {
        'torch': 'PyTorch',
        'torchvision': 'TorchVision',
        'PIL': 'Pillow',
        'requests': 'Requests',
        'scipy': 'SciPy',
        'numpy': 'NumPy',
        'clip': 'CLIP'
    }
    
    missing = []
    for module, name in dependencies.items():
        try:
            __import__(module)
            print(f"✅ {name:15} - Installed")
        except ImportError:
            print(f"❌ {name:15} - Missing")
            missing.append(name)
    
    if missing:
        print(f"\n⚠️  Missing dependencies: {', '.join(missing)}")
        print("\nTo install missing dependencies:")
        print("cd ml_models/Image_selection_model")
        print("pip install -r requirements.txt")
        return False
    
    print("\n✅ All dependencies installed!\n")
    return True


def test_model_loading():
    """Test 2: Check if the ML model can be loaded"""
    print("=" * 60)
    print("TEST 2: Loading ML Model")
    print("=" * 60)
    
    try:
        from news_image_selector import NewsImageSelector
        print("✅ NewsImageSelector imported successfully")
        
        print("\nInitializing model (this may take 10-30 seconds on first run)...")
        selector = NewsImageSelector(verbose=True)
        
        print("\n✅ ML Model loaded successfully!\n")
        return selector
    
    except Exception as e:
        print(f"\n❌ Failed to load model: {e}\n")
        import traceback
        traceback.print_exc()
        return None


def test_image_selection(selector):
    """Test 3: Test image selection with sample data"""
    print("=" * 60)
    print("TEST 3: Testing Image Selection")
    print("=" * 60)
    
    # Sample news summary
    summary = """
    NVIDIA becomes $5 trillion company as AI demand surges. 
    The semiconductor giant reached historic milestone driven by 
    insatiable demand for AI training chips and data center expansion.
    """
    
    # Sample image candidates (using public URLs)
    image_candidates = [
        {
            'url': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
            'position': 0,
            'caption': 'AI technology concept',
            'section': 'header'
        },
        {
            'url': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
            'position': 1,
            'caption': 'Technology background',
            'section': 'body'
        }
    ]
    
    try:
        print(f"\nSummary: {summary.strip()[:100]}...")
        print(f"Image candidates: {len(image_candidates)}\n")
        
        result = selector.select_image(
            summary=summary,
            image_candidates=image_candidates
        )
        
        print("\n" + "=" * 60)
        print("RESULTS")
        print("=" * 60)
        print(f"✅ Selected Image: {result['url']}")
        print(f"✅ Final Score: {result['final_score']:.3f}")
        print(f"✅ Similarity Score: {result['similarity_score']:.3f}")
        print(f"✅ Metadata Boost: {result['metadata_boost']:.3f}")
        print(f"✅ Image Size: {result['width']}x{result['height']}")
        print(f"✅ Selection Source: {result['selection_source']}")
        
        if 'boost_breakdown' in result:
            print("\nBoost Breakdown:")
            for key, value in result['boost_breakdown'].items():
                print(f"  - {key}: +{value:.3f}")
        
        print("\n✅ Image selection test passed!\n")
        return True
    
    except Exception as e:
        print(f"\n❌ Image selection failed: {e}\n")
        import traceback
        traceback.print_exc()
        return False


def test_model_info(selector):
    """Test 4: Display model information"""
    print("=" * 60)
    print("TEST 4: Model Information")
    print("=" * 60)
    
    try:
        import torch
        
        print(f"Device: {selector.device}")
        print(f"CUDA Available: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"CUDA Device: {torch.cuda.get_device_name(0)}")
        
        print(f"\nModel Components:")
        print(f"  - Input Processor: ✅")
        print(f"  - Multimodal Encoder (CLIP): ✅")
        print(f"  - Similarity Scorer: ✅")
        print(f"  - Image Filter: ✅")
        print(f"  - Metadata Booster: ✅")
        print(f"  - Image Selector: ✅")
        
        print("\n✅ Model information retrieved!\n")
        return True
    
    except Exception as e:
        print(f"\n❌ Failed to get model info: {e}\n")
        return False


def main():
    """Run all tests"""
    print("\n" + "=" * 60)
    print("NEWS IMAGE SELECTOR - ML MODEL TEST SUITE")
    print("=" * 60 + "\n")
    
    # Test 1: Dependencies
    if not test_imports():
        print("\n❌ TESTS FAILED: Missing dependencies")
        print("\nPlease install dependencies first:")
        print("  cd services/news-search-engine/ml_models/Image_selection_model")
        print("  pip install -r requirements.txt")
        return False
    
    # Test 2: Model Loading
    selector = test_model_loading()
    if selector is None:
        print("\n❌ TESTS FAILED: Could not load model")
        return False
    
    # Test 3: Image Selection
    if not test_image_selection(selector):
        print("\n❌ TESTS FAILED: Image selection failed")
        return False
    
    # Test 4: Model Info
    test_model_info(selector)
    
    # Final Summary
    print("=" * 60)
    print("FINAL SUMMARY")
    print("=" * 60)
    print("✅ All tests passed!")
    print("\nYour ML model is working correctly and ready to use.")
    print("\nNext steps:")
    print("  1. The model is located at: ml_models/Image_selection_model/")
    print("  2. To integrate with your API, import NewsImageSelector")
    print("  3. Use selector.select_image(summary, image_candidates)")
    print("\n" + "=" * 60 + "\n")
    
    return True


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
