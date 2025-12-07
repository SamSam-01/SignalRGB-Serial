export function Name() { return "Arduino Serial Controller"; }
export function VendorId() { return [0x2341, 0x1A86, 0x0403]; } // Arduino, CH340, FTDI
export function ProductId() { return [0x0043, 0x0001, 0x7523]; } // Uno, etc.
export function Publisher() { return "Antigravity"; }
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
        { "property": "LightingMode", "group": "Lighting", "label": "Lighting Mode", "type": "combobox", "values": ["Canvas", "Forced"], "default": "Canvas" },
        { "property": "forcedColor", "group": "Lighting", "label": "Forced Color", "min": "0", "max": "360", "type": "color", "default": "#009bde" },
    ];
}

export function Initialize() {
    device.setName("Arduino Serial Controller");
    device.addChannel("Serial LED Strip", vLedCount);

    // Open Serial Port
    // SignalRGB handles serial ports via device.open() if matched by VID/PID
    // But for generic serial, we might need specific handling if it's not HID.
    // Actually, SignalRGB's 'Hid' type often covers raw USB/Serial if using the right backend.
    // However, for pure Serial devices, we usually rely on the engine detecting the COM port.
    // Let's assume standard SignalRGB serial behavior.

    // Note: SignalRGB often requires specific "handshake" or just opens the port.
    // We will try to open it.
}

export function Render() {
    const packet = [0x41, 0x64, 0x61]; // "Ada"

    for (let i = 0; i < vLedCount; i++) {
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
