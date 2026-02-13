import * as Meyda from 'meyda';

export interface AudioStats {
    rms: number;
    spectralCentroid: number;
    energy: number;
    bass: number;
    mid: number;
    high: number;
}

export class AudioController {
    private audioContext: AudioContext | null = null;
    private source: MediaStreamAudioSourceNode | null = null;
    private analyser: AnalyserNode | null = null;
    private mediaStream: MediaStream | null = null;
    private meydaAnalyzer: any | null = null;

    private fftSize: number = 512;
    private dataArray: Uint8Array | null = null;

    public isRunning: boolean = false;

    constructor() { }

    async initialize() {
        if (this.isRunning) return;

        try {
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    autoGainControl: false,
                    noiseSuppression: false
                }
            });

            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = this.fftSize;
            this.analyser.smoothingTimeConstant = 0.8;

            this.source.connect(this.analyser);

            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

            // Bruteforce cast to handle broken Meyda types
            const MeydaAny = Meyda as any;
            // Support both default export and named export patterns
            const createAnalyzer = MeydaAny.createMeydaAnalyzer || MeydaAny.default?.createMeydaAnalyzer || MeydaAny;

            if (typeof createAnalyzer === 'function') {
                this.meydaAnalyzer = createAnalyzer({
                    audioContext: this.audioContext,
                    source: this.source,
                    bufferSize: this.fftSize,
                    featureExtractors: ['rms', 'spectralCentroid', 'energy'],
                    callback: (_features: any) => {
                        // Optional callback
                    }
                });
            } else if (MeydaAny.createMeydaAnalyzer) {
                this.meydaAnalyzer = MeydaAny.createMeydaAnalyzer({
                    audioContext: this.audioContext,
                    source: this.source,
                    bufferSize: this.fftSize,
                    featureExtractors: ['rms', 'spectralCentroid', 'energy'],
                    callback: (_features: any) => {
                        // Optional callback
                    }
                });
            } else {
                console.error("Could not find createMeydaAnalyzer in Meyda module", Meyda);
            }

            if (this.meydaAnalyzer) {
                this.meydaAnalyzer.start();
            }
            this.isRunning = true;
            console.log("Audio Engine Initialized");

        } catch (error) {
            console.error("Error initializing AudioController:", error);
            throw error;
        }
    }

    getFrequencyData(): Uint8Array {
        if (!this.analyser || !this.dataArray) return new Uint8Array(0);
        this.analyser.getByteFrequencyData(this.dataArray as any);
        return this.dataArray;
    }

    getStats(): AudioStats {
        if (!this.meydaAnalyzer) return { rms: 0, spectralCentroid: 0, energy: 0, bass: 0, mid: 0, high: 0 };

        const features = this.meydaAnalyzer.get(['rms', 'spectralCentroid', 'energy']);

        const freqData = this.getFrequencyData();
        const bass = this.getAverageBand(freqData, 0, 10);
        const mid = this.getAverageBand(freqData, 10, 100);
        const high = this.getAverageBand(freqData, 100, 255);

        return {
            rms: features?.rms || 0,
            spectralCentroid: features?.spectralCentroid || 0,
            energy: features?.energy || 0,
            bass: bass / 255,
            mid: mid / 255,
            high: high / 255
        };
    }

    private getAverageBand(data: Uint8Array, start: number, end: number): number {
        if (end > data.length) end = data.length;
        let sum = 0;
        for (let i = start; i < end; i++) {
            sum += data[i];
        }
        return sum / (end - start || 1);
    }

    stop() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
        }
        if (this.audioContext) {
            this.audioContext.close();
        }
        if (this.meydaAnalyzer) {
            this.meydaAnalyzer.stop();
        }
        this.isRunning = false;
    }
}

export const audioController = new AudioController();
