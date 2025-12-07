#include <FastLED.h>

#define DATA_PIN    3
#define LED_TYPE    WS2811
#define COLOR_ORDER GRB
#define NUM_LEDS    48
#define BRIGHTNESS  255

CRGB leds[NUM_LEDS];

// Serial Protocol Header "Ada"
uint8_t prefix[] = {'A', 'd', 'a'};

void setup() {
  FastLED.addLeds<LED_TYPE, DATA_PIN, COLOR_ORDER>(leds, NUM_LEDS).setCorrection(TypicalLEDStrip);
  FastLED.setBrightness(BRIGHTNESS);
  
  // Initialize Serial at high speed
  Serial.begin(115200);
  
  // Flash LEDs on startup to show it's working
  fill_solid(leds, NUM_LEDS, CRGB::Red);
  FastLED.show();
  delay(500);
  fill_solid(leds, NUM_LEDS, CRGB::Green);
  FastLED.show();
  delay(500);
  fill_solid(leds, NUM_LEDS, CRGB::Blue);
  FastLED.show();
  delay(500);
  fill_solid(leds, NUM_LEDS, CRGB::Black);
  FastLED.show();
}

void loop() {
  // Wait for the magic word
  for(int i = 0; i < sizeof(prefix); ++i) {
    while (!Serial.available()); // Wait for data
    if (prefix[i] != Serial.read()) {
      i = -1; // Reset if mismatch
    }
  }

  // Read LED data
  // We expect NUM_LEDS * 3 bytes (R, G, B for each LED)
  // Note: SignalRGB sends data in the order expected by the plugin.
  // We will assume the plugin sends RGB.
  
  // Use Serial.readBytes for efficiency if possible, or a loop
  // FastLED's leds array is basically raw bytes (R, G, B) if we cast it, 
  // but FastLED internal layout depends on struct. 
  // Safest is to read into a buffer or directly if we trust the layout.
  // CRGB is struct { r, g, b }. So it is contiguous.
  
  Serial.readBytes((char*)leds, NUM_LEDS * 3);
  
  FastLED.show();
}
