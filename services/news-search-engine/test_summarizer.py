import sys
import os

# Add the root directory to path to find services
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
# Ensure we can find the modules in the current dir too
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from services.summarizer_service import SummarizerService

def test_summarization():
    print("=" * 60)
    print("TEST: Summarization Model")
    print("=" * 60)
    
    summarizer = SummarizerService()
    
    long_text = """
    Zeiss has announced the global deployment of its latest Extreme Ultraviolet (EUV) lithography systems, 
    marking a significant milestone for the semiconductor industry. These advanced machines are critical 
    for the production of the next generation of chips, specifically those designed on sub-2nm nodes. 
    As the demand for more powerful and energy-efficient smartphones, AI accelerators, and high-performance 
    computing grows, Zeiss's technology enables chipmakers like TSMC and Intel to push the physical 
    limits of silicon. The new systems utilize a high-NA (Numerical Aperture) technique, which allows for 
    finer resolution in circuit printing. Industry analysts suggest that this deployment will secure 
    Europe's position in the global tech supply chain while accelerating the transition to more 
    compact and capable consumer electronics over the next decade. Furthermore, the partnership 
    between Zeiss and ASML continues to be the backbone of modern chip fabrication, with these 
    new models expected to be operational in major fabrication plants by early 2026.
    """
    
    print("\nOriginal Text (truncated):")
    print(long_text.strip()[:200] + "...")
    
    print("\nGenerating summary...")
    summary = summarizer.summarize(long_text)
    
    print("\n" + "-" * 60)
    print("RESULT SUMMARY:")
    print("-" * 60)
    print(summary)
    print("-" * 60)
    print(f"Word Count: {len(summary.split())}")
    
    if len(summary.split()) <= 65:
        print("\n✅ Test Passed: Summary is within the target word count.")
    else:
        print("\n❌ Test Failed: Summary is too long.")

if __name__ == "__main__":
    test_summarization()
