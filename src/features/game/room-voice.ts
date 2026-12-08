"use client";

export type VoiceSignalData =
    | { kind: "offer"; sdp: string }
    | { kind: "answer"; sdp: string }
    | { kind: "ice"; candidate: string }
    | { kind: "bye" };

export type VoicePeer = { playerId: string; seat: number; muted: boolean };

type SendSignal = (toPlayerId: string, data: VoiceSignalData) => void;

const ICE: RTCConfiguration = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

/** Mesh voice: smaller playerId offers to larger ones to avoid glare. */
export class RoomVoice {
    private stream: MediaStream | null = null;
    private peers = new Map<string, RTCPeerConnection>();
    private remoteAudio = new Map<string, HTMLAudioElement>();
    private muted = false;
    private live = false;
    private youId: string | null = null;
    private sendSignal: SendSignal | null = null;
    private onChange: (() => void) | null = null;

    get enabled() {
        return this.live;
    }

    get isMuted() {
        return this.muted;
    }

    bind(youId: string, sendSignal: SendSignal, onChange: () => void) {
        this.youId = youId;
        this.sendSignal = sendSignal;
        this.onChange = onChange;
    }

    async enable() {
        if (this.live) return;
        this.stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true },
            video: false,
        });
        this.live = true;
        this.muted = false;
        this.onChange?.();
    }

    async disable() {
        if (!this.live) return;
        for (const id of [...this.peers.keys()]) this.dropPeer(id, true);
        this.stream?.getTracks().forEach((t) => t.stop());
        this.stream = null;
        this.live = false;
        this.muted = false;
        this.onChange?.();
    }

    setMuted(muted: boolean) {
        this.muted = muted;
        for (const track of this.stream?.getAudioTracks() ?? []) track.enabled = !muted;
        this.onChange?.();
    }

    syncRoster(peers: VoicePeer[]) {
        if (!this.live || !this.youId) return;
        const others = peers.filter((p) => p.playerId !== this.youId);
        const ids = new Set(others.map((p) => p.playerId));
        for (const id of this.peers.keys()) if (!ids.has(id)) this.dropPeer(id, false);
        for (const peer of others) {
            if (this.peers.has(peer.playerId)) continue;
            if (this.youId < peer.playerId) void this.call(peer.playerId);
            else this.ensurePc(peer.playerId);
        }
    }

    async handleSignal(fromPlayerId: string, data: VoiceSignalData) {
        if (!this.live || fromPlayerId === this.youId) return;
        if (data.kind === "bye") {
            this.dropPeer(fromPlayerId, false);
            return;
        }
        const pc = this.ensurePc(fromPlayerId);
        if (data.kind === "offer") {
            await pc.setRemoteDescription({ type: "offer", sdp: data.sdp });
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            if (answer.sdp) this.sendSignal?.(fromPlayerId, { kind: "answer", sdp: answer.sdp });
            return;
        }
        if (data.kind === "answer") {
            await pc.setRemoteDescription({ type: "answer", sdp: data.sdp });
            return;
        }
        try {
            await pc.addIceCandidate(JSON.parse(data.candidate) as RTCIceCandidateInit);
        } catch {
            /* late candidate after close */
        }
    }

    private async call(peerId: string) {
        const pc = this.ensurePc(peerId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        if (offer.sdp) this.sendSignal?.(peerId, { kind: "offer", sdp: offer.sdp });
    }

    private ensurePc(peerId: string) {
        const existing = this.peers.get(peerId);
        if (existing) return existing;
        const pc = new RTCPeerConnection(ICE);
        this.peers.set(peerId, pc);
        for (const track of this.stream?.getTracks() ?? []) pc.addTrack(track, this.stream!);
        pc.onicecandidate = (event) => {
            if (!event.candidate) return;
            this.sendSignal?.(peerId, {
                kind: "ice",
                candidate: JSON.stringify(event.candidate.toJSON()),
            });
        };
        pc.ontrack = (event) => {
            const [stream] = event.streams;
            if (!stream) return;
            let audio = this.remoteAudio.get(peerId);
            if (!audio) {
                audio = new Audio();
                audio.autoplay = true;
                this.remoteAudio.set(peerId, audio);
            }
            audio.srcObject = stream;
            void audio.play().catch(() => undefined);
        };
        pc.onconnectionstatechange = () => {
            if (pc.connectionState === "failed" || pc.connectionState === "closed")
                this.dropPeer(peerId, false);
        };
        return pc;
    }

    private dropPeer(peerId: string, sayBye: boolean) {
        if (sayBye) this.sendSignal?.(peerId, { kind: "bye" });
        const pc = this.peers.get(peerId);
        if (pc) {
            pc.onicecandidate = null;
            pc.ontrack = null;
            pc.close();
            this.peers.delete(peerId);
        }
        const audio = this.remoteAudio.get(peerId);
        if (audio) {
            audio.srcObject = null;
            this.remoteAudio.delete(peerId);
        }
    }
}
