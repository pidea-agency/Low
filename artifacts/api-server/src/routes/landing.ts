import { Router, type IRouter } from "express";

interface PublicLandingResponse {
  success: true;
  office: {
    name: string;
    whatsappNumber: string;
    whatsappFormatted: string;
    whatsappUrl: string;
  };
}

const router: IRouter = Router();

router.get("/landing/data", (_req, res) => {
  const configuredNumber = process.env.PUBLIC_CONSULTATION_WHATSAPP?.trim() ?? "";
  const number = configuredNumber.replace(/^\+/, "");
  const whatsappNumber = /^[1-9]\d{7,14}$/.test(number) ? number : "";
  const response: PublicLandingResponse = {
    success: true,
    office: {
      name: "منصة ديوان القانونية",
      whatsappNumber,
      whatsappFormatted: whatsappNumber ? `+${whatsappNumber}` : "",
      whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}` : "",
    },
  };
  res.set("Cache-Control", "no-store").json(response);
});

export default router;
