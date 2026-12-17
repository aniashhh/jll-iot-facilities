CXX      := g++
CXXFLAGS := -std=c++17 -Wall -Wextra -Werror -O2
TARGET   := test_firmware_pure
SRC      := test_firmware_pure.cpp
HEADERS  := \
	../teste_agua_lcd_rgb/Classifications.h \
	../teste_agua_lcd_rgb/CommandParser.h \
	../teste_agua_lcd_rgb/OfflineTelemetryQueue.h \
	../teste_agua_lcd_rgb/WelfordStats.h \
	../teste_agua_lcd_rgb/config.h \
	../teste_agua_lcd_rgb/types.h

.PHONY: all test clean

all: $(TARGET)

$(TARGET): $(SRC) $(HEADERS)
	$(CXX) $(CXXFLAGS) $(SRC) -o $(TARGET)

test: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)
