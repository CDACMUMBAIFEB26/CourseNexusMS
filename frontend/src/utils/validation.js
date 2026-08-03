export const validationPatterns = {
  name: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^[5-9]\d{9}$|^\+[1-9]\d{6,14}$/,
  address: /^[\s\S]{10,300}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/,
  location: /^[A-Za-z0-9][A-Za-z0-9\s,.'-]{1,99}$/,
  profession: /^[A-Za-z][A-Za-z\s&./-]{1,79}$/,
  url: /^https?:\/\/(?:www\.)?[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?:[/?#][^\s]*)?$/,
  linkedInUrl: /^https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/,
  githubUrl: /^https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9-]+\/?$/,
  youtubeUrl: /^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/)[A-Za-z0-9_-]{6,}(?:[?&][^\s]*)?$/,
  imageUrl: /^https?:\/\/[^\s]+\.(?:jpg|jpeg|png|webp|gif)(?:\?[^\s]*)?$/i,
  shortText: /^[A-Za-z0-9][A-Za-z0-9\s.,'?!&:;()/_+-]{1,199}$/,
};

export const validationMessages = {
  name: "Use 2-80 letters, spaces, apostrophes, dots, or hyphens.",
  email: "Enter a valid email address.",
  phone: "Enter a valid 10-digit number starting with 5-9, or use international format starting with +.",
  address: "Address must be at least 10 characters.",
  password: "Use 8-64 chars with uppercase, lowercase, number, and special character.",
  location: "Use 2-100 letters/numbers with spaces, commas, dots, apostrophes, or hyphens.",
  profession: "Use 2-80 letters with spaces and common symbols.",
  url: "Enter a valid URL starting with http:// or https://.",
  linkedInUrl: "Enter a valid LinkedIn profile URL, e.g. https://linkedin.com/in/username.",
  githubUrl: "Enter a valid GitHub profile URL, e.g. https://github.com/username.",
  youtubeUrl: "Enter a valid YouTube video URL.",
  imageUrl: "Enter a valid image URL ending in jpg, jpeg, png, webp, or gif.",
  shortText: "Use 2-200 characters without unsupported symbols.",
};

/**
 * What it does: Checks whether a form value satisfies the supplied validation pattern.
 * How it works: It normalizes empty values to an empty string, trims surrounding
 * whitespace, and tests the cleaned value against the provided regular expression.
 */
export function matchesPattern(value, pattern) {
  return pattern.test((value || "").trim());
}

/**
 * What it does: Builds a reusable optional-field validation rule for Ant Design forms.
 * How it works: It packages the regular expression, error message, and trim transform
 * into the object shape that form items can consume.
 */
export function optionalPatternRule(pattern, message) {
  return {
    pattern,
    message,
    transform: (value) => (value || "").trim(),
  };
}
