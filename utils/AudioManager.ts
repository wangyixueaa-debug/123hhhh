export class AudioManager {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private timeoutIds: number[] = [];
  private isMuted: boolean = false;

  private noteFreqs: { [key: string]: number } = {
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99
  };

  // Melody: [Note, Duration (seconds)]
  private melody: [string, number][] = [
    ['G4', 0.4], ['G4', 0.4], ['A4', 0.8], ['G4', 0.8], ['C5', 0.8], ['B4', 1.2], // Happy birthday to you
    ['G4', 0.4], ['G4', 0.4], ['A4', 0.8], ['G4', 0.8], ['D5', 0.8], ['C5', 1.2], // Happy birthday to you
    ['G4', 0.4], ['G4', 0.4], ['G5', 0.8], ['E5', 0.8], ['C5', 0.8], ['B4', 0.8], ['A4', 1.2], // Happy birthday dear...
    ['F5', 0.4], ['F5', 0.4], ['E5', 0.8], ['C5', 0.8], ['D5', 0.8], ['C5', 1.6]  // Happy birthday to you
  ];

  constructor() {}

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.gainNode) {
        this.gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
        this.gainNode.gain.setValueAtTime(muted ? 0 : 0.1, this.ctx.currentTime);
    }
  }

  public async resume() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  public playSong() {
    this.resume();
    if (this.isPlaying || !this.ctx) return;
    this.isPlaying = true;

    let startTime = this.ctx.currentTime + 0.1;

    this.melody.forEach(([note, duration]) => {
      this.scheduleNote(note, duration, startTime);
      startTime += duration;
    });

    // Loop
    const totalDuration = this.melody.reduce((acc, [, dur]) => acc + dur, 0);
    const loopId = window.setTimeout(() => {
        this.isPlaying = false;
        if(this.ctx) this.playSong();
    }, totalDuration * 1000);
    
    this.timeoutIds.push(loopId);
  }

  private scheduleNote(note: string, duration: number, startTime: number) {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine'; // Soft tone
    osc.frequency.value = this.noteFreqs[note];

    // Envelope
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.1, startTime + 0.05); // Attack
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.05); // Decay

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  public stop() {
    this.isPlaying = false;
    this.timeoutIds.forEach(id => clearTimeout(id));
    this.timeoutIds = [];
    // We don't close the context, just stop scheduling
    // If we wanted to kill active sounds we'd need to track oscillator nodes, 
    // but they expire naturally.
  }
}

export const audioManager = new AudioManager();