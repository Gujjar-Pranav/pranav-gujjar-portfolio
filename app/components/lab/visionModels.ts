import type {
  ObjectDetection,
  DetectedObject,
} from "@tensorflow-models/coco-ssd";
import type { GraphModel, Tensor } from "@tensorflow/tfjs";
export type Detection = DetectedObject;
export type SegBase = "panoptic" | "ade20k" | "pascal";
import type { ImageSegmentationPipeline } from "@huggingface/transformers";
let panoptic: Promise<ImageSegmentationPipeline> | undefined;
async function exists(url: string) {
  try {
    const r = await fetch(url, { method: "HEAD" });
    return r.ok && !r.headers.get("content-type")?.includes("text/html");
  } catch {
    return false;
  }
}
export const SEG_URL = {
  ade20k:
    "https://tfhub.dev/tensorflow/tfjs-model/deeplab/ade20k/1/quantized/2/1/model.json?tfjs-format=file",
  pascal:
    "https://tfhub.dev/tensorflow/tfjs-model/deeplab/pascal/1/quantized/2/1/model.json?tfjs-format=file",
};
let runtime: Promise<typeof import("@tensorflow/tfjs")> | undefined;
let detector: Promise<ObjectDetection> | undefined;
const segmenters: Partial<
  Record<Exclude<SegBase, "panoptic">, Promise<GraphModel>>
> = {};
async function tfRuntime() {
  runtime ??= import("@tensorflow/tfjs")
    .then(async (tf) => {
      await tf.ready();
      return tf;
    })
    .catch((e) => {
      runtime = undefined;
      throw e;
    });
  return runtime;
}
export function loadDetector() {
  detector ??= tfRuntime()
    .then(async () => {
      const coco = await import("@tensorflow-models/coco-ssd");
      // Higher-capacity MobileNet V2 rather than the lite variant.
      return coco.load({
        base: "mobilenet_v2",
        modelUrl:
          process.env.NEXT_PUBLIC_LAB_COCO_V2_MODEL_URL ||
          ((await exists("/lab/models/coco-v2/model.json"))
            ? "/lab/models/coco-v2/model.json"
            : undefined),
      });
    })
    .catch((e) => {
      detector = undefined;
      throw e;
    });
  return detector;
}
function overlap(a: number[], b: number[]) {
  const w = Math.max(
    0,
    Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]),
  );
  const h = Math.max(
    0,
    Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]),
  );
  const intersection = w * h;
  return intersection / Math.max(1, a[2] * a[3] + b[2] * b[3] - intersection);
}
export function mergeDetections(list: Detection[], limit: number) {
  const selected: Detection[] = [];
  for (const d of list.slice().sort((a, b) => b.score - a.score)) {
    if (
      !selected.some(
        (s) => s.class === d.class && overlap(s.bbox, d.bbox) > 0.4,
      )
    )
      selected.push(d);
    if (selected.length >= limit) break;
  }
  return selected;
}
export async function detectObjects(
  canvas: HTMLCanvasElement,
  score: number,
  limit: number,
  tiled = false,
) {
  const model = await loadDetector();
  const detections = await model.detect(canvas, limit, score);
  if (!tiled || canvas.width < 300 || canvas.height < 220) return detections;
  const w = Math.round(canvas.width * 0.62),
    h = Math.round(canvas.height * 0.62);
  const crop = document.createElement("canvas");
  crop.width = w;
  crop.height = h;
  const ctx = crop.getContext("2d")!;
  for (const top of [0, canvas.height - h])
    for (const left of [0, canvas.width - w]) {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(canvas, left, top, w, h, 0, 0, w, h);
      const boxes = await model.detect(crop, limit, score);
      for (const d of boxes) {
        const [x, y, bw, bh] = d.bbox;
        // Ignore regions clipped by an interior crop edge; their full-image
        // or another overlapping tile detection should represent the object.
        if (
          (left > 0 && x < 3) ||
          (top > 0 && y < 3) ||
          (left + w < canvas.width && x + bw > w - 3) ||
          (top + h < canvas.height && y + bh > h - 3)
        )
          continue;
        detections.push({ ...d, bbox: [x + left, y + top, bw, bh] });
      }
    }
  return mergeDetections(detections, limit);
}
export type SegmentEntry = { id: number; name: string; score: number | null };
export type SegmentOutput = {
  labels: Int32Array;
  width: number;
  height: number;
  entries: SegmentEntry[];
};
async function loadPanoptic() {
  panoptic ??= (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = true;
    env.allowRemoteModels = true;
    env.localModelPath = "/lab/models/";
    if (env.backends.onnx.wasm) {
      env.backends.onnx.wasm.numThreads = 1;
      if (await exists("/lab/ort/ort-wasm-simd-threaded.jsep.wasm"))
        env.backends.onnx.wasm.wasmPaths = "/lab/ort/";
    }
    // A local, repaired DETR model takes precedence over an older CacheStorage entry.
    const localDetr = await exists(
      "/lab/models/Xenova/detr-resnet-50-panoptic/onnx/model_quantized.onnx",
    );
    if (!localDetr)
      throw new Error(
        "Local DETR model missing. Run the Lab segmentation repair script.",
      );
    const previousBrowserCache = env.useBrowserCache;
    env.useBrowserCache = false;
    let model: ImageSegmentationPipeline;
    try {
      model = await pipeline<"image-segmentation">(
        "image-segmentation",
        "Xenova/detr-resnet-50-panoptic",
        { device: "wasm", dtype: "q8", local_files_only: true },
      );
    } finally {
      env.useBrowserCache = previousBrowserCache;
    }
    // Limit resolution to reduce attention/activation memory on laptop browsers.
    if (model.processor.image_processor)
      model.processor.image_processor.size = {
        shortest_edge: 384,
        longest_edge: 640,
      };
    return model;
  })().catch((e) => {
    panoptic = undefined;
    throw e;
  });
  return panoptic;
}
async function panopticSegment(
  canvas: HTMLCanvasElement,
  threshold: number,
): Promise<SegmentOutput> {
  const model = await loadPanoptic();
  const { RawImage } = await import("@huggingface/transformers");
  const results = await model(RawImage.fromCanvas(canvas), {
    threshold,
    mask_threshold: 0.5,
    overlap_mask_area_threshold: 0.6,
    label_ids_to_fuse: [],
    target_sizes: [
      [
        Math.max(
          1,
          Math.round(
            canvas.height *
              Math.min(1, 640 / Math.max(canvas.width, canvas.height)),
          ),
        ),
        Math.max(
          1,
          Math.round(
            canvas.width *
              Math.min(1, 640 / Math.max(canvas.width, canvas.height)),
          ),
        ),
      ],
    ],
  });
  const width = canvas.width,
    height = canvas.height,
    labels = new Int32Array(width * height);
  const entries: SegmentEntry[] = [];
  results.forEach((r, i) => {
    const id = i + 1;
    entries.push({ id, name: r.label ?? "unknown", score: r.score });
    const mask = r.mask;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const mi =
          (Math.min(mask.height - 1, Math.floor((y * mask.height) / height)) *
            mask.width +
            Math.min(mask.width - 1, Math.floor((x * mask.width) / width))) *
          mask.channels;
        if (mask.data[mi] > 127) labels[y * width + x] = id;
      }
  });
  return { labels, width, height, entries };
}
async function loadSegmenter(base: Exclude<SegBase, "panoptic">) {
  const custom =
    base === "ade20k"
      ? process.env.NEXT_PUBLIC_LAB_ADE20K_MODEL_URL
      : process.env.NEXT_PUBLIC_LAB_PASCAL_MODEL_URL;
  segmenters[base] ??= tfRuntime()
    .then(async (tf) => {
      const local = "/lab/models/deeplab-" + base + "/model.json";
      return tf.loadGraphModel(
        custom || ((await exists(local)) ? local : SEG_URL[base]),
      );
    })
    .catch((e) => {
      delete segmenters[base];
      throw e;
    });
  return segmenters[base]!;
}
/*
 * DeepLab graph input: RGB 0..255, resized longest edge=513, NHWC int32.
 * This follows the publicly documented TensorFlow.js DeepLab model
 * preprocessing convention (Google LLC, Apache-2.0). Separate TFJS 4
 * graph loader avoids the legacy package's incompatible TFJS 3 peer range.
 */
export async function segmentImage(
  canvas: HTMLCanvasElement,
  base: SegBase,
  threshold = 0.4,
): Promise<SegmentOutput> {
  if (base === "panoptic") return panopticSegment(canvas, threshold);
  const tf = await tfRuntime(),
    model = await loadSegmenter(base);
  const factor = 513 / Math.max(canvas.width, canvas.height);
  const w = Math.max(1, Math.round(canvas.width * factor)),
    h = Math.max(1, Math.round(canvas.height * factor));
  let result: Tensor | undefined;
  try {
    result = tf.tidy(() => {
      const pixels = tf.browser.fromPixels(canvas);
      const resized = tf.image
        .resizeBilinear(pixels, [h, w])
        .expandDims(0)
        .cast("int32");
      const outputs = model.execute(resized);
      if (Array.isArray(outputs)) {
        if (outputs.length !== 1)
          throw new Error("Unexpected segmentation model outputs");
        return outputs[0].squeeze();
      }
      return outputs.squeeze();
    });
    if (result.rank !== 2)
      throw new Error("Unexpected segmentation output shape");
    const [height, width] = result.shape;
    const labels = Int32Array.from(await result.data());
    validateSegmentation(labels, base);
    return {
      labels,
      width,
      height,
      entries: segLabels[base].map((name, id) => ({ id, name, score: null })),
    };
  } finally {
    result?.dispose();
  }
}
export function validateSegmentation(
  labels: Int32Array,
  base: Exclude<SegBase, "panoptic">,
) {
  const max = base === "ade20k" ? 150 : 20;
  if (labels.some((v) => !Number.isInteger(v) || v < 0 || v > max))
    throw new Error(
      "Unexpected class indices; verify the model matches this dataset.",
    );
}
// Class index mappings, not predicted labels. ADE20K has background + 150 categories.
export const segLabels: Record<Exclude<SegBase, "panoptic">, string[]> = {
  pascal: [
    "background",
    "airplane",
    "bicycle",
    "bird",
    "boat",
    "bottle",
    "bus",
    "car",
    "cat",
    "chair",
    "cow",
    "dining table",
    "dog",
    "horse",
    "motorcycle",
    "person",
    "potted plant",
    "sheep",
    "sofa",
    "train",
    "TV",
  ],
  ade20k: [
    "background",
    "wall",
    "building",
    "sky",
    "floor",
    "tree",
    "ceiling",
    "road",
    "bed",
    "windowpane",
    "grass",
    "cabinet",
    "sidewalk",
    "person",
    "earth",
    "door",
    "table",
    "mountain",
    "plant",
    "curtain",
    "chair",
    "car",
    "water",
    "painting",
    "sofa",
    "shelf",
    "house",
    "sea",
    "mirror",
    "rug",
    "field",
    "armchair",
    "seat",
    "fence",
    "desk",
    "rock",
    "wardrobe",
    "lamp",
    "bathtub",
    "railing",
    "cushion",
    "base",
    "box",
    "column",
    "signboard",
    "chest",
    "counter",
    "sand",
    "sink",
    "skyscraper",
    "fireplace",
    "refrigerator",
    "grandstand",
    "path",
    "stairs",
    "runway",
    "case",
    "pool",
    "pillow",
    "screen",
    "stairway",
    "river",
    "bridge",
    "bookcase",
    "blind",
    "coffee",
    "toilet",
    "flower",
    "book",
    "hill",
    "bench",
    "countertop",
    "stove",
    "palm",
    "kitchen",
    "computer",
    "swivel chair",
    "boat",
    "bar",
    "arcade",
    "hovel",
    "bus",
    "towel",
    "light",
    "truck",
    "tower",
    "chandelier",
    "awning",
    "streetlight",
    "booth",
    "television",
    "airplane",
    "dirt",
    "apparel",
    "pole",
    "land",
    "bannister",
    "escalator",
    "ottoman",
    "bottle",
    "buffet",
    "poster",
    "stage",
    "van",
    "ship",
    "fountain",
    "conveyer",
    "canopy",
    "washer",
    "plaything",
    "swimming pool",
    "stool",
    "barrel",
    "basket",
    "waterfall",
    "tent",
    "bag",
    "minibike",
    "cradle",
    "oven",
    "ball",
    "food",
    "step",
    "tank",
    "trade",
    "microwave",
    "pot",
    "animal",
    "bicycle",
    "lake",
    "dishwasher",
    "screen (class 132)",
    "blanket",
    "sculpture",
    "hood",
    "sconce",
    "vase",
    "traffic",
    "tray",
    "ashcan",
    "fan",
    "pier",
    "screen (class 143)",
    "plate",
    "monitor",
    "bulletin",
    "shower",
    "radiator",
    "glass",
    "clock",
    "flag",
  ],
};
