// 과정 영상 v12 음악: 악기 한 줄(악보 JSON)을 맥에 들어 있는 Logic/GarageBand 샘플 악기(.exs)로 오프라인 렌더한다.
// 사용: swift render_sampler.swift 악보.json 출력.wav
// 악보 JSON: {"exs": "...exs 경로", "length": 초, "gain": 1.0, "notes": [[시작초, 길이초, 음높이(MIDI), 세기(1-127)], ...], "cc": [[초, 번호, 값], ...]}
import AVFoundation
import Foundation

struct Score: Decodable { let exs: String; let length: Double; let notes: [[Double]]; let cc: [[Double]]? ; let gain: Double? }
let args = CommandLine.arguments
let score = try! JSONDecoder().decode(Score.self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
let outURL = URL(fileURLWithPath: args[2])
let sr = 48000.0
let engine = AVAudioEngine()
let sampler = AVAudioUnitSampler()
engine.attach(sampler)
let fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 2)!
engine.connect(sampler, to: engine.mainMixerNode, format: fmt)
try! engine.enableManualRenderingMode(.offline, format: fmt, maximumFrameCount: 256)
try! sampler.loadInstrument(at: URL(fileURLWithPath: score.exs))
sampler.masterGain = Float(20 * log10(score.gain ?? 1.0))
try! engine.start()

enum Ev { case on(UInt8, UInt8), off(UInt8), cc(UInt8, UInt8) }
var evs: [(Int, Int, Ev)] = [] // (프레임, 순서, 사건) — 같은 프레임이면 끄기 먼저
for n in score.notes {
  let s = Int(n[0] * sr), e = Int((n[0] + n[1]) * sr)
  evs.append((s, 1, .on(UInt8(n[2]), UInt8(max(1, min(127, n[3]))))))
  evs.append((e, 0, .off(UInt8(n[2]))))
}
for c in score.cc ?? [] { evs.append((Int(c[0] * sr), 0, .cc(UInt8(c[1]), UInt8(c[2])))) }
evs.sort { $0.0 != $1.0 ? $0.0 < $1.0 : $0.1 < $1.1 }

let total = AVAudioFramePosition(score.length * sr)
let file = try! AVAudioFile(forWriting: outURL, settings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: sr, AVNumberOfChannelsKey: 2, AVLinearPCMBitDepthKey: 24, AVLinearPCMIsFloatKey: false])
let buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: 256)!
var idx = 0
while engine.manualRenderingSampleTime < total {
  let now = Int(engine.manualRenderingSampleTime)
  while idx < evs.count && evs[idx].0 <= now {
    switch evs[idx].2 {
    case .on(let p, let v): sampler.startNote(p, withVelocity: v, onChannel: 0)
    case .off(let p): sampler.stopNote(p, onChannel: 0)
    case .cc(let n, let v): sampler.sendController(n, withValue: v, onChannel: 0)
    }
    idx += 1
  }
  let frames = min(AVAudioFrameCount(256), AVAudioFrameCount(total - engine.manualRenderingSampleTime))
  let st = try! engine.renderOffline(frames, to: buf)
  guard st == .success else { print("렌더 상태", st.rawValue); break }
  try! file.write(from: buf)
}
print("저장:", outURL.path)
