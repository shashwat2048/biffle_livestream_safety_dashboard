import { apiRequest } from "@/api/client"
import type { VerifyOtpData } from "@/api/types"

export function sendOtp(phone_number: string) {
  return apiRequest<null>("/auth/mobile-signin/", {
    method: "POST",
    body: { phone_number },
  })
}

export function verifyOtp(phone_number: string, otp: string) {
  return apiRequest<VerifyOtpData>("/auth/verify-otp/", {
    method: "POST",
    body: { phone_number, otp },
  })
}
