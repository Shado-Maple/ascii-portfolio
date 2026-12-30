"use strict";
// Side B, scheduled against the audio clock rather than frame time.
function radio() {
    const ctx = new AudioContext(), out = ctx.createGain(), delay = ctx.createDelay(), echo = ctx.createGain();
    out.connect(ctx.destination);
    delay.delayTime.value = .34;
    echo.gain.value = .18;
    delay.connect(echo).connect(out);
    function note(key, time, duration, gain, type = 'sine') {
        const v = ctx.createOscillator(), env = ctx.createGain();
        v.type = type;
        v.frequency.value = 440 * 2 ** ((key - 69) / 12);
        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(gain, time + .025);
        env.gain.exponentialRampToValueAtTime(.0001, time + duration);
        v.connect(env).connect(out);
        env.connect(delay);
        v.start(time);
        v.stop(time + duration);
    }
    let index = 0, next = ctx.currentTime + .04;
    function queue() {
        if (next < ctx.currentTime)
            next = ctx.currentTime + .03;
        while (next < ctx.currentTime + 1) {
            const step = index % 16, bar = Math.floor(index / 16) % 8, root = [43, 40, 45, 38][bar % 4];
            const chord = [0, 1, 1, 0][bar % 4] ? [0, 3, 7, 10] : [0, 4, 7, 11];
            if (!step || step === 10) {
                note(root, next, 1.4, .23);
                chord.forEach((n, i) => note(root + 12 + n, next + i * .025, 1.1, .062, 'triangle'));
            }
            if (step % 4 === 0)
                note(33, next, .19, .26);
            if ([0, 3, 7, 8, 12, 14].includes(step))
                note(root + 24 + chord[(step + bar * 3) % 4], next, .76, .034, 'square');
            index++;
            next += (.167) * (index % 2 ? 1.08 : .92);
        }
    }
    void ctx.resume();
    queue();
    const loop = setInterval(queue, 300);
    return { run: (on) => on ? ctx.resume() : ctx.suspend(), volume: (v) => out.gain.setTargetAtTime(v, ctx.currentTime, .025), stop: () => { clearInterval(loop); void ctx.close(); } };
}
