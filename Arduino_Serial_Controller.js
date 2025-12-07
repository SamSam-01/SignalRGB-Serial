export function Name() { return "Arduino Serial Controller"; }
export function VendorId() { return [0x2341, 0x1A86, 0x0403]; } // Arduino, CH340, FTDI
export function ProductId() { return []; } // Match any PID for these VIDs
export function Publisher() { return "Antigravity"; }
export function ImageUrl() { return "https://assets.signalrgb.com/devices/brands/arduino/uno.png"; }
export function Size() { return [1, 1]; } // Virtual size
export function Type() { return "Serial"; }
export function DefaultPosition() { return [0, 0]; }
export function DefaultScale() { return 1.0; }
/* global
    device
*/

const vLedCount = 48; // Match Arduino NUM_LEDS
const vBaudRate = 115200;

export function ControllableParameters() {
    return [
        { "property": "shutdownColor", "group": "Lighting", "label": "Shutdown Color", "min": "0", "max": "360", "type": "color", "default": "#000000" },
        let color;
        if (device.controllableParameters.LightingMode === "Forced") {
        color = hexToRgb(device.controllableParameters.forcedColor);
    } else {
        color = device.channel("Serial LED Strip").led(i); // Get color from canvas
    }

    packet.push(color.r);
    packet.push(color.g);
    packet.push(color.b);
}

device.write(packet, 65535); // Write to serial
}

export function Shutdown() {
    // Optional: Send black color
    const packet = [0x41, 0x64, 0x61];
    const color = hexToRgb(device.controllableParameters.shutdownColor);
    for (let i = 0; i < vLedCount; i++) {
        packet.push(color.r);
        packet.push(color.g);
        packet.push(color.b);
    }
    device.write(packet, 65535);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}
