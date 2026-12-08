import { NextResponse } from "next/server";
import { getOccupationCatalogue, searchOccupations } from "@/lib/catalogues";
import {
  getFoundationManifest,
  getIndependentQualificationClaims,
} from "@/lib/catalogues/foundation";
import { apiErrorResponse } from "@/lib/validation/api-response";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sectorId = searchParams.get("sectorId") ?? undefined;
    const query = searchParams.get("q") ?? undefined;

    const catalogue = getOccupationCatalogue();
    const manifest = getFoundationManifest();
    const occupations = searchOccupations({ sectorId, query }).map((occ) => {
      const claims = getIndependentQualificationClaims({
        qpCode: occ.QPCode,
        nqrCode: occ.qualificationCode,
      });
      return {
        ...occ,
        foundationVerification: {
          existsInNqrSnapshot: claims.existsInNqr === "confirmed_in_snapshot",
          qpRelationshipStatus: claims.qpToNqrRelationship,
          pmkvySchemeAssociation: claims.pmkvySchemeAssociation,
          hasVerifiedCompetencyFramework: occ.competencyRequirements.length > 0,
        },
      };
    });

    return NextResponse.json({
      schemaVersion: catalogue.schemaVersion,
      foundationCatalogueVersion: `${manifest.schemaVersion}@${manifest.auditReferenceDate}`,
      sourceAuthority: catalogue.sourceAuthority,
      importedAt: catalogue.importedAt,
      sectors: catalogue.sectors,
      occupations,
    });
  } catch (err) {
    return apiErrorResponse(err, "Could not load official occupation catalogue.");
  }
}
