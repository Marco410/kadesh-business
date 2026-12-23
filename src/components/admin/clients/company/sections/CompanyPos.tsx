"use client";

import CompanyPosDeposits from "./CompanyPosDeposits";
import CompanyPosPortal from "./CompanyPosPortal";
import CompanyServices from "./CompanyServices";

/** What Kadesh's team needs to run this company's Kadesh POS. The company only sees its deposit accounts and bank reference. */
export default function CompanyPos({ companyId }: { companyId: string }) {
  return (
    <div className="flex flex-col gap-4">
      <CompanyPosPortal companyId={companyId} />
      <CompanyPosDeposits companyId={companyId} />
      <CompanyServices companyId={companyId} />
    </div>
  );
}
