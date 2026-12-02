// alarm-watch.js — exit 0 when the user makes a deliberate "I am here" gesture.
//
// Run by alarm-start.sh as:  osascript -l JavaScript alarm-watch.js
//
// Two gestures count, and both are chosen so that an accidental bump of the
// desk does not silence the alarm:
//   * two key presses within KEY_WINDOW_MS of each other. Modifier keys
//     (Shift, Control, Option, Command, Fn, Caps Lock) count as well.
//   * a mouse or trackpad shake: SHAKE_REVERSALS changes of direction along one
//     axis within SHAKE_WINDOW_MS, each stroke at least STROKE_POINTS long
//
// It reads counters and the pointer position that macOS keeps for every
// process, so it needs no Accessibility or Input Monitoring permission. It
// cannot see WHICH key was pressed, only that one was.
//
// Any error ends the script with a non-zero status, which alarm-start.sh
// treats as "no gesture" — the alarm then keeps sounding until the hook or the
// time limit stops it.

ObjC.import('CoreGraphics');
ObjC.import('AppKit');

var POLL_SECONDS    = 0.05;
var KEY_WINDOW_MS   = 1000;
var STROKE_POINTS   = 50;
var SHAKE_REVERSALS = 3;
var SHAKE_WINDOW_MS = 1500;

var HID_STATE     = 1;   // kCGEventSourceStateHIDSystemState: hardware events only
var KEY_DOWN      = 10;  // kCGEventKeyDown: one event per press of an ordinary key
var FLAGS_CHANGED = 12;  // kCGEventFlagsChanged: a modifier key, one event on
                         // press AND one on release

// Scoring, so that one press of any single key never reaches the threshold:
//   ordinary key press            2 points
//   modifier press or release     1 point   (a full tap is 2 points)
// KEY_POINTS_NEEDED = 3 is reached by two ordinary keys, by a modifier plus an
// ordinary key, or by the second press of a modifier double-tap.
var KEY_POINTS_NEEDED = 3;

function keyCount()  { return $.CGEventSourceCounterForEventType(HID_STATE, KEY_DOWN); }
function flagCount() { return $.CGEventSourceCounterForEventType(HID_STATE, FLAGS_CHANGED); }

// Tracks one axis of pointer movement and records each change of direction
// that follows a stroke of at least STROKE_POINTS.
function Axis(start) {
    this.dir = 0;            // 0 = no stroke yet, 1 = increasing, -1 = decreasing
    this.extreme = start;    // furthest point reached in the current stroke
    this.reversals = [];     // times (ms) of recent changes of direction
}

Axis.prototype.feed = function (v, now) {
    if (this.dir === 0) {
        if (Math.abs(v - this.extreme) >= STROKE_POINTS) {
            this.dir = v > this.extreme ? 1 : -1;
            this.extreme = v;
        }
    } else if ((v - this.extreme) * this.dir > 0) {
        this.extreme = v;                               // stroke continues
    } else if (Math.abs(v - this.extreme) >= STROKE_POINTS) {
        this.dir = -this.dir;                           // came back far enough
        this.extreme = v;
        this.reversals.push(now);
    }
    while (this.reversals.length && now - this.reversals[0] > SHAKE_WINDOW_MS) {
        this.reversals.shift();
    }
    return this.reversals.length >= SHAKE_REVERSALS;
};

function run() {
    var lastKeys = keyCount();
    var lastFlags = flagCount();
    var points = [];         // [time in ms, points] for recent key events

    var p = $.NSEvent.mouseLocation;
    var xAxis = new Axis(p.x);
    var yAxis = new Axis(p.y);

    while (true) {
        delay(POLL_SECONDS);
        var now = Date.now();

        var keys = keyCount();
        var flags = flagCount();
        var gained = 2 * Math.max(0, keys - lastKeys) + Math.max(0, flags - lastFlags);
        lastKeys = keys;
        lastFlags = flags;
        if (gained > 0) points.push([now, gained]);
        while (points.length && now - points[0][0] > KEY_WINDOW_MS) points.shift();
        var total = 0;
        for (var i = 0; i < points.length; i++) total += points[i][1];
        if (total >= KEY_POINTS_NEEDED) return;

        p = $.NSEvent.mouseLocation;
        var shakenX = xAxis.feed(p.x, now);
        var shakenY = yAxis.feed(p.y, now);
        if (shakenX || shakenY) return;
    }
}
