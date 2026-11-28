import React from "react";

interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown> | null>;
}

export function JsonLd({ data }: JsonLdProps) {
  const filteredData = Array.isArray(data)
    ? data.filter((item) => item !== null)
    : data;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(filteredData),
      }}
    />
  );
}
