const canvas = document.getElementById("canvas");
const hueSlider = document.getElementById("hue");
const satSlider = document.getElementById("sat");
const lightSlider = document.getElementById("light");
const saveBtn = document.getElementById("save");
const previewEls = Array.from(document.querySelectorAll(".preview"));

const size = 16;
const colors = [
	{ h: 0, s: 100, l: 50 },
	{ h: 120, s: 100, l: 50 },
	{ h: 240, s: 100, l: 50 },
];

let selectedIndex = 0;
let isDrawing = false;

function toHsl(c) {
	return `hsl(${c.h}, ${c.s}%, ${c.l}%)`;
}

function updateTracks(c) {
	satSlider.style.background = `linear-gradient(to right, hsl(${c.h}, 0%, ${c.l}%), hsl(${c.h}, 100%, ${c.l}%))`;
	lightSlider.style.background = `linear-gradient(to right, hsl(${c.h}, ${c.s}%, 0%), hsl(${c.h}, ${c.s}%, 50%), hsl(${c.h}, ${c.s}%, 100%))`;
}

function selectPreview(index) {
	selectedIndex = index;
	previewEls.forEach((el, i) => {
		el.classList.toggle("active", i === index);
	});
	const c = colors[index];
	hueSlider.value = c.h;
	satSlider.value = c.s;
	lightSlider.value = c.l;
	updateTracks(c);
}

function updateSelectedColor() {
	const c = colors[selectedIndex];
	c.h = Number(hueSlider.value);
	c.s = Number(satSlider.value);
	c.l = Number(lightSlider.value);
	previewEls[selectedIndex].style.background = toHsl(c);
	updateTracks(c);
}

function paintPixel(el) {
	if (el && el.classList.contains("pixel")) {
		el.style.backgroundColor = toHsl(colors[selectedIndex]);
	}
}

for (let i = 0; i < size * size; i++) {
	const pixel = document.createElement("div");
	pixel.classList.add("pixel");
	canvas.appendChild(pixel);
}

previewEls.forEach((el, index) => {
	el.style.background = toHsl(colors[index]);
	el.addEventListener("click", () => selectPreview(index));
});

hueSlider.addEventListener("input", updateSelectedColor);
satSlider.addEventListener("input", updateSelectedColor);
lightSlider.addEventListener("input", updateSelectedColor);

canvas.addEventListener("pointerdown", (e) => {
	isDrawing = true;
	paintPixel(e.target);
});

window.addEventListener("pointermove", (e) => {
	if (!isDrawing) return;
	const target = document.elementFromPoint(e.clientX, e.clientY);
	paintPixel(target);
});

window.addEventListener("pointerup", () => {
	isDrawing = false;
});

window.addEventListener("pointercancel", () => {
	isDrawing = false;
});

saveBtn.addEventListener("click", () => {
	const scale = 32;
	const offscreen = document.createElement("canvas");
	offscreen.width = size * scale;
	offscreen.height = size * scale;
	const ctx = offscreen.getContext("2d");

	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, offscreen.width, offscreen.height);

	const pixels = canvas.children;
	for (let i = 0; i < pixels.length; i++) {
		const bg = pixels[i].style.backgroundColor;
		if (!bg) continue;
		const x = (i % size) * scale;
		const y = Math.floor(i / size) * scale;
		ctx.fillStyle = bg;
		ctx.fillRect(x, y, scale, scale);
	}

	const link = document.createElement("a");
	link.download = "pixeldraw.png";
	link.href = offscreen.toDataURL("image/png");
	link.click();
});

selectPreview(0);
