"use client";

import CompanyPosDeposits from "./CompanyPosDeposits";
import CompanyPosPortal from "./CompanyPosPortal";
import CompanyPosProducts from "./CompanyPosProducts";
import CompanyServices from "./CompanyServices";

/** What Kadesh's team needs to run this company's Kadesh POS: its products, then the services. Of the services the company only sees its deposit accounts and bank reference. */
export default function CompanyPos({ companyId }: { companyId: string }) {
  return (
    <div className="flex flex-col gap-4">
      <CompanyPosProducts companyId={companyId} />
      <CompanyPosPortal companyId={companyId} />
      <CompanyPosDeposits companyId={companyId} />
      <CompanyServices companyId={companyId} />
    </div>
  );
}
