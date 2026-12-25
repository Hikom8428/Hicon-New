import type { Metadata } from "next";
import { IndustryCards } from "@/components/site/IndustryCards";
import { Container, PageHeader } from "@/components/site/Section";
import { getIndustries } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Solutions by Industry",
  description: "Door and panel solutions for pharma clean rooms, hospitals, cold chain and food processing, warehousing and refrigerated transport.",
  path: "/industries",
});

export default async function IndustriesPage() {
  return (
    <>
      <PageHeader breadcrumbLd title="Solutions by Industry" text="Each sector has its own temperature, hygiene and traffic demands. Start with yours." crumbs={[{ label: "Industries" }]} />
      <Container><IndustryCards industries={await getIndustries()} to="industry" eager={5} /></Container>
    </>
  );
}
