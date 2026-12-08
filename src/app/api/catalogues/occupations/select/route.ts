import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { getOccupationById, occupationToTargetRequirements } from "@/lib/catalogues";
import { getIndependentQualificationClaims } from "@/lib/catalogues/foundation";
import { apiErrorResponse } from "@/lib/validation/api-response";

const SelectOccupationSchema = z.object({
  occupationId: z.string().trim().min(1, "Please select an official job role from the catalogue."),
});

export async function POST(req: Request) {
  try {
    await getOrCreateSession();
    const { occupationId } = SelectOccupationSchema.parse(await req.json());
    const occupation = getOccupationById(occupationId);

    if (!occupation) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_OCCUPATION_ID",
            message:
              "Arbitrary job titles are not permitted. Please select an official job role from the catalogue.",
          },
        },
        { status: 400 },
      );
    }

    const targetRequirements = occupationToTargetRequirements(occupation);
    const foundationClaims = getIndependentQualificationClaims({
      qpCode: occupation.QPCode,
      nqrCode: occupation.qualificationCode,
    });

    return NextResponse.json({
      occupation,
      targetRequirements,
      foundationClaims,
      promptVersion: "catalogue-deterministic.v1",
    });
  } catch (err) {
    return apiErrorResponse(err, "Could not select official occupation.");
  }
}
