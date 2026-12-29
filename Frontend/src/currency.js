/**
 * One definition of money for the whole app.
 *
 * The server charges in PAYMENT_CURRENCY, which is PKR unless the deployment
 * overrides it, while the interface had grown three separate formatters that
 * all printed dollars: the storefront wrote "$45,000", the seller dashboard
 * "$45,000.00" and the buyer's order history "US$45000.00". A used laptop
 * therefore read as a hundred and thirty-five thousand dollars on a site that
 * was about to take rupees for it.
 *
 * Changing the symbol is the honest half of the fix, because the amount the
 * customer is charged does not move: only the label catches up with it. The
 * other half — deciding to bill in dollars instead — would change what people
 * pay, so it belongs to whoever runs the shop, not to a formatter.
 *
 * Every screen imports from here. Three copies is how they drifted apart.
 */

/**
 * The symbol shown beside an amount. It has to agree with the server's
 * PAYMENT_CURRENCY; if that is ever changed, change this with it.
 */
export const CURRENCY_SYMBOL = "Rs";

/**
 * `45000` -> `Rs 45,000`, `1234.5` -> `Rs 1,234.50`, junk -> `Rs 0`.
 *
 * Whole amounts drop the decimals: rupee prices are quoted in whole rupees,
 * and ".00" on every price adds noise to a card without adding information.
 */
export const formatMoney = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return `${CURRENCY_SYMBOL} 0`;

  const whole = amount % 1 === 0;
  return `${CURRENCY_SYMBOL} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export default formatMoney;
