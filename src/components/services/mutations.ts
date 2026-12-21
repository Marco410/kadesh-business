import { gql } from "@apollo/client";

/** Public, no session. Rate limited per IP in kadesh-back (`services_diagnosis_ip`). */
export const REQUEST_SERVICE_DIAGNOSIS_MUTATION = gql`
  mutation RequestServiceDiagnosis($input: ServiceDiagnosisInput!) {
    requestServiceDiagnosis(input: $input) {
      success
      code
      message
      fieldErrors {
        field
        message
      }
    }
  }
`;

export type RequestServiceDiagnosisVariables = {
  input: {
    name: string;
    business: string;
    whatsapp: string;
    email: string | null;
    projectType: string;
    goal: string;
    budget: string;
    website: string | null;
  };
};

export type RequestServiceDiagnosisResponse = {
  requestServiceDiagnosis: {
    success: boolean;
    code: string | null;
    message: string;
    fieldErrors: Array<{ field: string; message: string }> | null;
  };
};
