const { authCookieOptions } = require("../utils/cookieOptions.js");

/**
 * Issues the customer auth cookie. Options come from the shared helper so the
 * logout handler can clear it with an exactly matching Set-Cookie.
 */
const sendToken = (user, statusCode, res) => {
  const token = user.getJwTToken();

  // Never echo the password hash back to the client.
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;

  return res
    .status(statusCode)
    .cookie("token", token, authCookieOptions())
    .json({
      success: true,
      message: "Signed in successfully",
      user: safeUser,
      token,
    });
};

module.exports = sendToken;
