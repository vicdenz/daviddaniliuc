import { BACKDROP_ANIMATION } from "@/components/backdrop/config";
import backgroundVertex from "@/components/shaders/vert/background.vert";
import topographicFragment from "@/components/shaders/frag/topographic-flow.frag";

export type BackdropFrame = {
	time: number;
	noiseTime: number;
	reveal: number;
	/** Left, bottom, right and top of up to two paper sheets, in CSS pixels from the bottom left. */
	covers: Float32Array;
};

const uniformNames = ["uAspect", "uTime", "uNoiseTime", "uReveal", "uPixelRatio", "uCovers", "uCoveredBand"] as const;

/** Starts compiling the backdrop shader, or returns null where WebGL 2 is unavailable. */
export function createRenderer(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
	if (!gl) return null;

	const parallelCompile = gl.getExtension("KHR_parallel_shader_compile");
	const program = gl.createProgram();
	for (const [type, source] of [[gl.VERTEX_SHADER, backgroundVertex], [gl.FRAGMENT_SHADER, topographicFragment]] as const) {
		const shader = gl.createShader(type);
		if (!shader) return null;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	let uniforms: Record<(typeof uniformNames)[number], WebGLUniformLocation | null> | undefined;
	const scaledCovers = new Float32Array(8);
	let band = 0;

	return {
		/** False while the browser is still compiling, so callers can wait without blocking the page. */
		isCompiled: () => !parallelCompile || gl.isContextLost() || Boolean(gl.getProgramParameter(program, parallelCompile.COMPLETION_STATUS_KHR)),
		/** Call once compiled. Returns false if the shader cannot run on this device. */
		start() {
			if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
			gl.useProgram(program);
			uniforms = Object.fromEntries(uniformNames.map((name) => [name, gl.getUniformLocation(program, name)])) as typeof uniforms;
			return true;
		},
		draw({ time, noiseTime, reveal, covers }: BackdropFrame, width: number, height: number, pixelRatio: number) {
			if (!uniforms) return;
			const pixelWidth = Math.floor(width * pixelRatio);
			const pixelHeight = Math.floor(height * pixelRatio);
			const resized = canvas.width !== pixelWidth || canvas.height !== pixelHeight;
			if (resized) {
				canvas.width = pixelWidth;
				canvas.height = pixelHeight;
				gl.viewport(0, 0, pixelWidth, pixelHeight);
			}
			for (let index = 0; index < covers.length; index++) scaledCovers[index] = covers[index] * pixelRatio;
			gl.uniform1f(uniforms.uAspect, width / Math.max(height, 1));
			gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
			gl.uniform1f(uniforms.uTime, time);
			gl.uniform1f(uniforms.uNoiseTime, noiseTime);
			gl.uniform1f(uniforms.uReveal, reveal);
			gl.uniform4fv(uniforms.uCovers, scaledCovers);
			// Resizing clears the canvas, so that frame redraws everything.
			band = (band + 1) % BACKDROP_ANIMATION.coveredBands;
			const bandHeight = pixelHeight / BACKDROP_ANIMATION.coveredBands;
			if (resized) gl.uniform2f(uniforms.uCoveredBand, 0, pixelHeight);
			else gl.uniform2f(uniforms.uCoveredBand, Math.floor(band * bandHeight), Math.floor((band + 1) * bandHeight));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		dispose: () => gl.deleteProgram(program),
	};
}
