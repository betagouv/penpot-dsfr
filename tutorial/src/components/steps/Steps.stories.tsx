import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { BeforeImportStep } from '@tutorial/src/components/steps/BeforeImportStep';
import { EndStep } from '@tutorial/src/components/steps/EndStep';
import { FigmaTransferStep } from '@tutorial/src/components/steps/FigmaTransferStep';
import { FontsStep } from '@tutorial/src/components/steps/FontsStep';
import { ImportCoreStep } from '@tutorial/src/components/steps/ImportCoreStep';
import { ImportFileStep } from '@tutorial/src/components/steps/ImportFileStep';
import { OptionalFilesStep } from '@tutorial/src/components/steps/OptionalFilesStep';
import { RelinkStep } from '@tutorial/src/components/steps/RelinkStep';
import { SituationStep } from '@tutorial/src/components/steps/SituationStep';
import { WelcomeStep } from '@tutorial/src/components/steps/WelcomeStep';
import { dsfrFiles } from '@tutorial/src/config/dsfr-files';
import { releaseFixture } from '@tutorial/src/fixtures/release';

const meta = {
  title: 'Steps',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Welcome: Story = {
  render: () => (
    <WelcomeStep
      release={releaseFixture}
      hasFigmaFiles={null}
      onHasFigmaFilesChange={fn()}
      dsfrVersion={null}
      onDsfrVersionChange={fn()}
      checkedPrerequisites={[]}
      onCheckedPrerequisitesChange={fn()}
    />
  ),
};

export const WelcomeOutdatedVersion: Story = {
  render: () => (
    <WelcomeStep
      release={releaseFixture}
      hasFigmaFiles={true}
      onHasFigmaFilesChange={fn()}
      dsfrVersion="1.12"
      onDsfrVersionChange={fn()}
      checkedPrerequisites={[]}
      onCheckedPrerequisitesChange={fn()}
    />
  ),
};

export const Situation: Story = {
  render: () => (
    <SituationStep latestDsfrVersion="1.15" hasFigmaFiles={true} onHasFigmaFilesChange={fn()} dsfrVersion={null} onDsfrVersionChange={fn()} />
  ),
};

export const Fonts: Story = {
  render: () => <FontsStep />,
};

export const BeforeImport: Story = {
  render: () => <BeforeImportStep />,
};

export const ImportCore: Story = {
  render: () => <ImportCoreStep bundle={releaseFixture.core!} />,
};

export const ImportFirstFile: Story = {
  render: () => <ImportFileStep file={dsfrFiles.pictogrammes} releaseFile={releaseFixture.files.pictogrammes!} previousFileKeys={[]} />,
};

export const ImportDependentFile: Story = {
  render: () => (
    <ImportFileStep file={dsfrFiles.composants} releaseFile={releaseFixture.files.composants!} previousFileKeys={['pictogrammes', 'fondamentaux']} />
  ),
};

export const ImportWithExtraFont: Story = {
  render: () => (
    <ImportFileStep
      file={dsfrFiles.modeles}
      releaseFile={releaseFixture.files.modeles!}
      previousFileKeys={['pictogrammes', 'fondamentaux', 'composants']}
    />
  ),
};

export const OptionalFiles: Story = {
  render: () => (
    <OptionalFilesStep release={releaseFixture} fileKeys={['modeles', 'beta']} selectedFileKeys={['beta']} onChange={fn()} hasFigmaFiles={true} />
  ),
};

export const FigmaTransfer: Story = {
  render: () => <FigmaTransferStep exportMethod={null} onExportMethodChange={fn()} conversionPlace="online" onConversionPlaceChange={fn()} />,
};

export const FigmaTransferManual: Story = {
  render: () => <FigmaTransferStep exportMethod="manual" onExportMethodChange={fn()} conversionPlace="online" onConversionPlaceChange={fn()} />,
};

export const FigmaTransferLocal: Story = {
  render: () => <FigmaTransferStep exportMethod="manual" onExportMethodChange={fn()} conversionPlace="local" onConversionPlaceChange={fn()} />,
};

export const FigmaTransferScript: Story = {
  render: () => <FigmaTransferStep exportMethod="script" onExportMethodChange={fn()} conversionPlace="online" onConversionPlaceChange={fn()} />,
};

export const Relink: Story = {
  render: () => <RelinkStep latestDsfrVersion="1.15" dsfrVersion="1.15" />,
};

export const RelinkOutdatedVersion: Story = {
  render: () => <RelinkStep latestDsfrVersion="1.15" dsfrVersion="1.12" />,
};

export const End: Story = {
  render: () => <EndStep hasFigmaFiles={false} onChangeSituation={fn()} />,
};
