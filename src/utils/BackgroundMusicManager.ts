// Background Music Manager for Steal a Brainrot
// Handles seamless looping, crossfading between Normal Map and Cheese Event,
// volume persistence, autoplay recovery, and custom track loading.

type MusicMode = 'normal' | 'cheese';

interface MusicState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number; // 0.0 to 1.0
  currentMode: MusicMode;
  currentTrackTitle: string;
  hasCustomNormalTrack: boolean;
}

const STORAGE_KEY_VOLUME = 'brainrot_bgm_volume';
const STORAGE_KEY_MUTED = 'brainrot_bgm_muted';
const IDB_STORE_NAME = 'brainrot_audio_store';
const IDB_KEY_NORMAL = 'normal_sala_track';

export class BackgroundMusicManager {
  private normalAudio: HTMLAudioElement | null = null;
  private cheeseAudio: HTMLAudioElement | null = null;
  private currentMode: MusicMode = 'normal';
  private isMuted: boolean = false;
  private volume: number = 0.45; // comfortable default background level
  private isInitialized: boolean = false;
  private listeners: Set<(state: MusicState) => void> = new Set();
  private fadeInterval: number | null = null;
  private customNormalUrl: string | null = null;
  private customNormalTitle: string | null = null;

  // Track sources provided by user (MP3 format)
  private cheeseSources = [
    '/assets/aistudio/videoplayback__1__f7cb37fa.mp3',
    '/assets/aistudio/videoplayback__1__99dbbfc7.m4a',
    '/assets/aistudio/cheese_event.m4a',
  ];

  private normalSources = [
    '/assets/aistudio/Sala_steal_a_brainrot_8bd4bb40.mp3',
    '/assets/aistudio/sala_steal_a_brainrot.m4a',
    '/assets/aistudio/sala steal a brainrot.m4a',
    '/assets/sala_steal_a_brainrot.m4a',
  ];

  constructor() {
    if (typeof window !== 'undefined') {
      const savedVol = localStorage.getItem(STORAGE_KEY_VOLUME);
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
        }
      }

      const savedMuted = localStorage.getItem(STORAGE_KEY_MUTED);
      if (savedMuted !== null) {
        this.isMuted = savedMuted === 'true';
      }

      // Check IndexedDB for any previously loaded custom normal track
      this.loadSavedCustomTrack();

      // Listen for first user interaction to resume audio if blocked by autoplay
      const unlockAudio = () => {
        this.resumeContext();
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
      };

      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });
      window.addEventListener('touchstart', unlockAudio, { passive: true });
    }
  }

  private initAudioElements() {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // 1. Cheese event audio element
    this.cheeseAudio = new Audio();
    this.cheeseAudio.loop = true;
    this.cheeseAudio.preload = 'auto';
    this.cheeseAudio.volume = this.isMuted ? 0 : this.volume;
    this.cheeseAudio.src = this.cheeseSources[0];

    // Handle fallback if primary source fails
    this.cheeseAudio.addEventListener('error', () => {
      if (this.cheeseAudio && this.cheeseSources[1] && this.cheeseAudio.src !== this.cheeseSources[1]) {
        this.cheeseAudio.src = this.cheeseSources[1];
        if (this.currentMode === 'cheese' && !this.isMuted) {
          this.cheeseAudio.play().catch(() => {});
        }
      }
    });

    // 2. Normal map audio element
    this.normalAudio = new Audio();
    this.normalAudio.loop = true;
    this.normalAudio.preload = 'auto';
    this.normalAudio.volume = this.isMuted ? 0 : this.volume;

    const normalSrc = this.customNormalUrl || this.normalSources[0];
    this.normalAudio.src = normalSrc;

    let normalFallbackIndex = 0;
    this.normalAudio.addEventListener('error', () => {
      normalFallbackIndex++;
      if (this.normalAudio && normalFallbackIndex < this.normalSources.length && !this.customNormalUrl) {
        this.normalAudio.src = this.normalSources[normalFallbackIndex];
        if (this.currentMode === 'normal' && !this.isMuted) {
          this.normalAudio.play().catch(() => {});
        }
      }
    });

    // Start playing the current mode track
    this.applyCurrentTrack();
  }

  private applyCurrentTrack() {
    if (!this.isInitialized) return;

    if (this.currentMode === 'cheese') {
      if (this.normalAudio) {
        this.fadeOutAndPause(this.normalAudio);
      }
      if (this.cheeseAudio) {
        this.fadeInAndPlay(this.cheeseAudio);
      }
    } else {
      if (this.cheeseAudio) {
        this.fadeOutAndPause(this.cheeseAudio);
      }
      if (this.normalAudio) {
        this.fadeInAndPlay(this.normalAudio);
      }
    }

    this.notifyState();
  }

  private fadeInAndPlay(audio: HTMLAudioElement) {
    if (this.isMuted) {
      audio.volume = 0;
      audio.play().catch(() => {});
      return;
    }

    const targetVolume = this.volume;
    audio.volume = 0;
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          let current = 0;
          const step = targetVolume / 15;
          const interval = window.setInterval(() => {
            current = Math.min(targetVolume, current + step);
            audio.volume = current;
            if (current >= targetVolume) {
              clearInterval(interval);
            }
          }, 40);
        })
        .catch(() => {
          // Will play on user interaction
        });
    }
  }

  private fadeOutAndPause(audio: HTMLAudioElement) {
    if (audio.paused) return;

    let current = audio.volume;
    const step = current / 10;
    const interval = window.setInterval(() => {
      current = Math.max(0, current - step);
      audio.volume = current;
      if (current <= 0) {
        clearInterval(interval);
        audio.pause();
        audio.currentTime = 0;
      }
    }, 40);
  }

  public setMode(mode: MusicMode) {
    if (this.currentMode === mode && this.isInitialized) return;
    this.currentMode = mode;
    if (!this.isInitialized) {
      this.initAudioElements();
    } else {
      this.applyCurrentTrack();
    }
  }

  public resumeContext() {
    if (!this.isInitialized) {
      this.initAudioElements();
    } else {
      const active = this.currentMode === 'cheese' ? this.cheeseAudio : this.normalAudio;
      if (active && !this.isMuted) {
        if (active.paused || active.volume === 0) {
          active.volume = this.volume;
          active.play().catch(() => {});
        }
      }
    }
    this.notifyState();
  }

  // Instantly pause background music (e.g. for dramatic admin spawn sequence)
  public pauseMusic() {
    if (this.cheeseAudio && !this.cheeseAudio.paused) {
      this.cheeseAudio.pause();
    }
    if (this.normalAudio && !this.normalAudio.paused) {
      this.normalAudio.pause();
    }
    this.notifyState();
  }

  // Resume background music cleanly
  public resumeMusic() {
    if (this.isMuted) return;
    this.initAudioElements();
    const active = this.currentMode === 'cheese' ? this.cheeseAudio : this.normalAudio;
    if (active && active.paused) {
      active.volume = this.volume;
      active.play().catch(() => {});
    }
    this.notifyState();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem(STORAGE_KEY_VOLUME, this.volume.toString());
    } catch {}

    const active = this.currentMode === 'cheese' ? this.cheeseAudio : this.normalAudio;
    if (active && !this.isMuted) {
      active.volume = this.volume;
    }
    this.notifyState();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem(STORAGE_KEY_MUTED, this.isMuted.toString());
    } catch {}

    if (this.isMuted) {
      if (this.cheeseAudio) this.cheeseAudio.volume = 0;
      if (this.normalAudio) this.normalAudio.volume = 0;
    } else {
      this.initAudioElements();
      const active = this.currentMode === 'cheese' ? this.cheeseAudio : this.normalAudio;
      if (active) {
        active.volume = this.volume;
        active.play().catch(() => {});
      }
    }

    this.notifyState();
    return this.isMuted;
  }

  public async setCustomNormalTrack(file: File) {
    try {
      if (this.customNormalUrl) {
        URL.revokeObjectURL(this.customNormalUrl);
      }
      this.customNormalUrl = URL.createObjectURL(file);
      this.customNormalTitle = file.name;

      if (this.normalAudio) {
        this.normalAudio.src = this.customNormalUrl;
        if (this.currentMode === 'normal' && !this.isMuted) {
          this.normalAudio.play().catch(() => {});
        }
      }

      // Persist in IndexedDB
      await this.saveCustomTrackToIDB(file);
      this.notifyState();
    } catch (err) {
      console.warn('Failed to set custom audio file:', err);
    }
  }

  private async saveCustomTrackToIDB(file: File) {
    return new Promise<void>((resolve, reject) => {
      const req = indexedDB.open('brainrot_db', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
        const store = tx.objectStore(IDB_STORE_NAME);
        store.put({ blob: file, name: file.name }, IDB_KEY_NORMAL);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });
  }

  private async loadSavedCustomTrack() {
    try {
      const fileData = await new Promise<{ blob: Blob; name: string } | null>((resolve) => {
        const req = indexedDB.open('brainrot_db', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
            db.createObjectStore(IDB_STORE_NAME);
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
            resolve(null);
            return;
          }
          const tx = db.transaction(IDB_STORE_NAME, 'readonly');
          const store = tx.objectStore(IDB_STORE_NAME);
          const getReq = store.get(IDB_KEY_NORMAL);
          getReq.onsuccess = () => resolve(getReq.result || null);
          getReq.onerror = () => resolve(null);
        };
        req.onerror = () => resolve(null);
      });

      if (fileData && fileData.blob) {
        this.customNormalUrl = URL.createObjectURL(fileData.blob);
        this.customNormalTitle = fileData.name;
        if (this.normalAudio) {
          this.normalAudio.src = this.customNormalUrl;
          if (this.currentMode === 'normal' && !this.isMuted) {
            this.normalAudio.play().catch(() => {});
          }
        }
        this.notifyState();
      }
    } catch {
      // Ignore idb load error
    }
  }

  public getState(): MusicState {
    const active = this.currentMode === 'cheese' ? this.cheeseAudio : this.normalAudio;
    const isPlaying = active ? !active.paused && !this.isMuted : false;
    
    let currentTrackTitle = 'Sala Steal a Brainrot';
    if (this.currentMode === 'cheese') {
      currentTrackTitle = '🧀 Evento del Queso (videoplayback.m4a)';
    } else if (this.customNormalTitle) {
      currentTrackTitle = `🎵 ${this.customNormalTitle}`;
    }

    return {
      isPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
      currentMode: this.currentMode,
      currentTrackTitle,
      hasCustomNormalTrack: !!this.customNormalUrl,
    };
  }

  public subscribe(listener: (state: MusicState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notifyState() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }
}

export const backgroundMusic = new BackgroundMusicManager();
