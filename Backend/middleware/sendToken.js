const { authCookieOptions } = require("../utils/cookieOptions.js");

/**
 * Issues the seller auth cookie. Options come from the shared helper so the
 * logout handler can clear it with an exactly matching Set-Cookie.
 */
const ShopToken = (user, statusCode, res) => {
  const token = user.getJwTToken();

  // Never echo the password hash back to the client.
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;

  return res
    .status(statusCode)
    .cookie("seller_token", token, authCookieOptions())
    .json({
      success: true,
      message: "Signed in successfully",
      user: safeUser,
      seller: safeUser,
      token,
    });
};

module.exports = ShopToken;
