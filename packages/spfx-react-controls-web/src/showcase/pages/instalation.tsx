import { Card, Stack, TypographyControl } from "@spteck/spfx-react-controls";
import { CodeBlock } from "../components/CodeBlock";
import { ShowcaseSection } from "../components/ShowcaseSection";
import { layoutHolyGrailCode } from "../data/layoutShowcaseCodeSamples";
import { PageHeader } from "../components/PageHeader";
import { tokens } from "@fluentui/react-components";

export const Installation: React.FC = () => {
  return (
    <Stack padding="l" gap="l">
      <PageHeader
        title="Installation & Setup"
        description="The @spteck/spfx-react-controls library provides a set of reusable React components for building user interfaces."
      />

      <Stack
        direction="vertical"
        gap="m"
        padding="m"
        background={tokens.colorNeutralBackground3}
      >
        <Card
          title="Installation Instructions"
          cardBody={
            <Stack padding="m" gap="xl">
              <TypographyControl fontSize="m">
                To install @spteck/spfx-react-controls, run the following command
                in your project directory:
              </TypographyControl>
              <CodeBlock
                code={`npm install @spteck/spfx-react-controls`}
                language="bash"
              />
              <TypographyControl fontSize="m">
                After installation, you can import and use the components in
                your React application as shown in the documentation and
                examples.
              </TypographyControl>
            </Stack>
          }
        />
      </Stack>
    </Stack>
  );
};
