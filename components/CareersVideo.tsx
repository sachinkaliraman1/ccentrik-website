"use client";

import { useEffect, useRef, useState } from "react";
import "./careers-video.css";

const ENTRANCE = "/video/careers/entrance.mov%20(2).mp4";
// The original opening starts with half the person outside the source frame.
const ENTRANCE_START = 1;

// Key the supplied green-screen footage on the GPU, preserving a transparent
// canvas over the hero. The source video remains untouched.
const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D footage;
uniform float crop;
uniform float center;
uniform float reveal;
varying vec2 uv;
void main() {
  vec2 sampleUV = vec2((uv.x - .5) * crop + center, 1. - uv.y);
  vec3 color = texture2D(footage, sampleUV).rgb;
  float other = max(color.r, color.b);
  float dominance = color.g - other;
  float ratio = color.g / max(other, .001);
  float green = smoothstep(.025, .105, dominance) * smoothstep(1.08, 1.28, ratio);
  float alpha = 1. - green;
  // Despill semi-transparent edges without changing opaque skin and fabric.
  color.g = mix(color.g, min(color.g, other), green);
  gl_FragColor = vec4(color, alpha * reveal);
}`;

export default function CareersVideo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) { setFailed(true); return; }
    const shaders: WebGLShader[] = [];
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Unable to create video shader");
      shaders.push(shader);
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Unable to compile video shader");
      return shader;
    };
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!program || !buffer || !texture) {
      gl.deleteProgram(program); gl.deleteBuffer(buffer); gl.deleteTexture(texture);
      setFailed(true); return;
    }
    try {
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Unable to link video shader");
    } catch {
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program); gl.deleteBuffer(buffer); gl.deleteTexture(texture);
      setFailed(true); return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, "footage"), 0);
    const crop = gl.getUniformLocation(program, "crop");
    const center = gl.getUniformLocation(program, "center");
    const reveal = gl.getUniformLocation(program, "reveal");
    let disposed = false, frame: number | null = null, inView = true, started = false, hasRendered = false;
    let presentedTime = ENTRANCE_START;
    let decodedFrames = -1;
    const useVideoFrames = typeof video.requestVideoFrameCallback === "function";
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const render = (mediaTime = presentedTime) => {
      if (disposed || !started || video.seeking || video.readyState < 2 || !video.videoWidth) return;
      presentedTime = mediaTime;
      gl.uniform1f(crop, (canvas.width / canvas.height) / (video.videoWidth / video.videoHeight));
      // Follow the incoming person within the portrait viewport, then settle
      // on the original centre. This avoids cutting him at the canvas edge.
      // Use the timestamp of the decoded frame, not the continuously advancing
      // playback clock: moving a repeated frame makes the entrance judder.
      const progress = Math.min(1, Math.max(0, (mediaTime - ENTRANCE_START) / 1.8));
      gl.uniform1f(center, .5 + .22 * (1 - progress) ** 2);
      gl.uniform1f(reveal, Math.min(1, Math.max(0, (mediaTime - ENTRANCE_START) / .25)));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!hasRendered) { hasRendered = true; setReady(true); }
    };
    const scheduleFrame = () => {
      if (disposed || frame !== null || video.paused) return;
      frame = useVideoFrames ? video.requestVideoFrameCallback((_now, metadata) => {
        frame = null;
        render(metadata.mediaTime);
        scheduleFrame();
      }) : requestAnimationFrame(() => {
        frame = null;
        const count = video.getVideoPlaybackQuality?.().totalVideoFrames;
        if (count === undefined || count !== decodedFrames) {
          decodedFrames = count ?? -1;
          render(video.currentTime);
        }
        scheduleFrame();
      });
    };
    const cancelFrame = () => {
      if (frame === null) return;
      if (useVideoFrames) video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      frame = null;
    };
    const onPlay = () => scheduleFrame();
    const onSeeked = () => { render(video.currentTime); scheduleFrame(); };
    const onEnded = () => render(video.currentTime);
    const play = () => {
      void video.play().catch(() => {
        if (!disposed) video.currentTime = Math.max(0, video.duration - .15);
      });
    };
    const onLoaded = () => {
      if (started) return;
      started = true;
      if (preference.matches) video.currentTime = Math.max(0, video.duration - .15);
      else { video.currentTime = ENTRANCE_START; if (inView) play(); }
    };
    const onError = () => { setFailed(true); };
    const onPreference = () => {
      if (preference.matches) { video.pause(); video.currentTime = Math.max(0, video.duration - .15); }
    };
    video.addEventListener("loadeddata", onLoaded);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", cancelFrame);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    preference.addEventListener("change", onPreference);
    const observer = new ResizeObserver(() => {
      const bounds = canvas.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(bounds.width * scale));
      const height = Math.max(1, Math.round(bounds.height * scale));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, canvas.width, canvas.height); render();
    }); observer.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) video.pause();
      else if (started && !preference.matches && !video.ended) play();
    }); visibility.observe(canvas);
    if (video.readyState >= 2) onLoaded();
    return () => {
      disposed = true; video.pause(); cancelFrame();
      observer.disconnect(); visibility.disconnect();
      video.removeEventListener("loadeddata", onLoaded); video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", cancelFrame);
      video.removeEventListener("ended", onEnded); video.removeEventListener("error", onError);
      preference.removeEventListener("change", onPreference);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program); gl.deleteBuffer(buffer); gl.deleteTexture(texture);
    };
  }, []);

  return (
    <div className="careers-video">
      <div className="careers-video-stage">
        <video ref={videoRef} src={ENTRANCE} muted playsInline preload="auto" className="careers-video-source" aria-hidden="true" />
        <canvas ref={canvasRef} className={ready && !failed ? "is-ready" : ""} role="img" aria-label="A professional in a navy suit walks in and folds his arms, welcoming you to Ccentrik." />
        {/* Retain a useful visual if video decoding or WebGL is unavailable. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {failed && <img className="careers-video-fallback" src="/img/pages/team.webp" alt="Working together at Ccentrik" />}
      </div>
    </div>
  );
}
