const photos = {
  forest: {
    alt: "Two people walking along a wooded path in warm morning sunlight",
    source:
      "https://www.pexels.com/photo/sunlight-through-trees-on-a-misty-path-with-hikers-29256717/",
  },
  dosa: {
    alt: "Golden masala dosa with potato filling and coconut chutney on a banana leaf",
    source: "https://www.pexels.com/photo/close-up-of-food-12392915/",
  },
  rice: {
    alt: "Chickpea and vegetable curry with rice on a blue ceramic plate",
    source:
      "https://www.pexels.com/photo/curry-and-rice-served-on-blue-plate-9213999/",
  },
  market: {
    alt: "Fresh greens, peppers, and courgettes at an outdoor farmers market",
    source:
      "https://www.pexels.com/photo/vibrant-farmers-market-with-fresh-vegetables-28991059/",
  },
  reading: {
    alt: "A sunlit reading chair beside a leafy plant and an arched window",
    source:
      "https://www.pexels.com/photo/armchair-between-potted-plant-and-window-20554739/",
  },
  journal: {
    alt: "An orange notebook, pens, and a laptop on a cafe table",
    source:
      "https://www.pexels.com/photo/planner-and-pens-on-table-with-laptop-4559555/",
  },
  soup: {
    alt: "A ceramic bowl of vegetable soup with tofu on a wooden table",
    source: "https://www.pexels.com/photo/bowl-with-soup-11834941/",
  },
  bowl: {
    alt: "A bowl of rice with broccoli and peppers beside chopsticks",
    source:
      "https://www.pexels.com/photo/rice-with-vegetables-in-bowl-beside-chopsticks-7111470/",
  },
} as const;
export type PhotoName = keyof typeof photos;
export function RealPhoto({
  name,
  className = "",
  eager = false,
}: {
  name: PhotoName;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      className={`ex-real-photo ${className}`}
      src={`/photos/${name}.jpg`}
      alt={photos[name].alt}
      width={1400}
      height={1000}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
export function PhotoCredits() {
  return (
    <details className="ex-photo-credits">
      <summary>About the photographs</summary>
      <p>
        Real stock photography from Pexels. These photographs illustrate the
        designs; they are not your personal photos.
      </p>
      <div>
        {Object.entries(photos).map(([name, photo]) => (
          <a key={name} href={photo.source} target="_blank" rel="noreferrer">
            {name === "rice"
              ? "Curry & rice"
              : name.charAt(0).toUpperCase() + name.slice(1)}{" "}
            ↗
          </a>
        ))}
      </div>
    </details>
  );
}
