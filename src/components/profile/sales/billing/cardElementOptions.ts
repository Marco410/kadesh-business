/** Stripe CardElement styles for the panel's light and dark themes. */
export const cardElementOptionsLight = {
  style: {
    base: {
      fontSize: "16px",
      color: "#212121",
      "::placeholder": { color: "#9e9e9e" },
      iconColor: "#212121",
    },
    invalid: {
      color: "#b91c1c",
      iconColor: "#b91c1c",
    },
  },
  hidePostalCode: true,
};

export const cardElementOptionsDark = {
  style: {
    base: {
      fontSize: "16px",
      color: "#ffffff",
      "::placeholder": { color: "#9ca3af" },
      iconColor: "#ffffff",
    },
    invalid: {
      color: "#f87171",
      iconColor: "#f87171",
    },
  },
  hidePostalCode: true,
};
