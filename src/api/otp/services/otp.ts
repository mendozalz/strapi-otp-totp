/**
 * otp service
 */

import { factories } from "@strapi/strapi";
import { isAfter } from "date-fns";
import { Totp } from "time2fa";

export default factories.createCoreService("api::otp.otp", ({ strapi }) => ({
  async verifyOtp(email: string, code: string) {
    // Primero buscar todos los OTPs para debug
    const allOtps = await strapi.db.query("api::otp.otp").findMany({
      where: {
        users_permissions_user: {
          email,
        },
      },
      populate: ["users_permissions_user"],
    });

    const otpEntry = await strapi.db.query("api::otp.otp").findOne({
      where: {
        code,
        users_permissions_user: {
          email,
        },
      },
      populate: ["users_permissions_user"],
    });

    if (!otpEntry) {
      return false;
    }

    const now = new Date().toISOString();
    const isTimeValid = isAfter(new Date(otpEntry.expiresAt), new Date(now));

    if (!isTimeValid) {
      return false;
    }

    try {
      await strapi.db.query("api::otp.otp").delete({
        where: { id: otpEntry.id },
      });

      return true;
    } catch (error) {
      console.error("Error deleting OTP:", error);
      return false;
    }
  }, // Añadida la coma aquí

  async verifyTotp(code: string, secret: string) {
    const isValid = Totp.validate({ passcode: code, secret });

    if (!isValid) return false;

    return true;
  },
}));
