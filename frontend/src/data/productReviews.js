const TEMPLATES = [
  {
    name: "Meera Shah",
    rating: 5,
    daysAgo: 6,
    comment: (product) =>
      `The ${product} fits exactly as described. The fabric is soft and the colour stayed the same after a wash.`,
  },
  {
    name: "Rahul Deshmukh",
    rating: 4,
    daysAgo: 14,
    comment: (product) =>
      `Good quality for the price. I have worn the ${product} a few times and it still looks new.`,
  },
  {
    name: "Ananya Iyer",
    rating: 5,
    daysAgo: 21,
    comment: (product) =>
      `Loved the stitching on this ${product}. It arrived well packed and the size chart was accurate.`,
  },
  {
    name: "Kabir Menon",
    rating: 4,
    daysAgo: 9,
    comment: (product) =>
      `Comfortable through a full day. The ${product} looks just like the photos on the page.`,
  },
  {
    name: "Sana Qureshi",
    rating: 5,
    daysAgo: 3,
    comment: (product) =>
      `Ordered the ${product} for a family function and got compliments all evening. Would buy again.`,
  },
  {
    name: "Vikram Patel",
    rating: 3,
    daysAgo: 27,
    comment: (product) =>
      `The ${product} is decent. True to size, though the fabric is a little lighter than I expected.`,
  },
  {
    name: "Priya Nair",
    rating: 5,
    daysAgo: 11,
    comment: (product) =>
      `Beautiful finish. The ${product} feels premium and the colour is even richer in person.`,
  },
  {
    name: "Arjun Kapoor",
    rating: 4,
    daysAgo: 16,
    comment: (product) =>
      `Delivery was quick and the ${product} matched the description. Happy with the purchase.`,
  },
];

const hashString = (value) => {
  let hash = 0;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
};

const formatDate = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const getProductReviews = (product) => {
  if (!product) return [];

  const productName = product.name || "product";
  const seed = hashString(product._id || productName);
  const count = 2 + (seed % 2);

  return Array.from({ length: count }, (_, index) => {
    const template = TEMPLATES[(seed + index * 3) % TEMPLATES.length];
    return {
      id: `${product._id || productName}-${index}`,
      name: template.name,
      rating: template.rating,
      date: formatDate(template.daysAgo + index),
      comment: template.comment(productName),
    };
  });
};

export const averageRating = (reviews) => {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return total / reviews.length;
};
