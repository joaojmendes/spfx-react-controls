import React, { useCallback, useState } from 'react';
import { Aniversaries, Stack } from '@spteck/spfx-react-controls';
import type { IAniversaryItem } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { aniversariesCodeSamples } from '../../data/aniversariesShowcaseCodeSamples';
import { aniversariesProps } from '../../data/componentProps';
import { sampleAniversaryItems } from '../../data/aniversariesShowcaseData';

export const AniversariesShowcase: React.FC = () => {
	const [lastCongratulated, setLastCongratulated] = useState<string | undefined>();
	const [lastClicked, setLastClicked] = useState<string | undefined>();

	const handleCongratulate = useCallback((item: IAniversaryItem) => {
		setLastCongratulated(item.displayName);
	}, []);

	const handleItemClick = useCallback((item: IAniversaryItem) => {
		setLastClicked(item.displayName);
	}, []);

	return (
		<Stack direction="vertical" gap="l">
			<PageHeader
				title="Anniversaries"
				description="Work-anniversary list with automatic next-occurrence sorting, a confetti 'Next up' highlight for the closest milestone, years-of-service badge, date display, and a congratulate action. Supports loading and empty states plus full visibility control over each visual element."
			/>

			{/* Basic */}
			<ShowcaseSection
				title="Basic"
				description="Renders upcoming anniversaries sorted by next occurrence. The first entry gets the confetti gradient treatment and a 'Next up' badge."
				code={aniversariesCodeSamples.basic}
				properties={aniversariesProps}
			>
				<Stack style={{ maxWidth: 640 }}>
					<Aniversaries items={sampleAniversaryItems} />
				</Stack>
			</ShowcaseSection>

			{/* Title, description & view-all */}
			<ShowcaseSection
				title="Title, Description & View All"
				description="Pass title, description, and onViewAll to render the full header with a navigation arrow button."
				code={aniversariesCodeSamples.withHeader}
			>
				<Stack style={{ maxWidth: 640 }}>
					<Aniversaries
						items={sampleAniversaryItems}
						title="Work Anniversaries"
						description="Celebrate your colleagues' milestones"
						onViewAll={() => alert('View all')}
					/>
				</Stack>
			</ShowcaseSection>

			{/* With congratulate + click actions */}
			<ShowcaseSection
				title="With Congratulate & Click Actions"
				description="Provide onCongratulate to show a congratulate icon on each row. Provide onItemClick to make rows selectable."
				code={aniversariesCodeSamples.withActions}
			>
				<Stack direction="vertical" gap="s" style={{ maxWidth: 640 }}>
					<Aniversaries
						items={sampleAniversaryItems}
						title="Work Anniversaries"
						onCongratulate={handleCongratulate}
						onItemClick={handleItemClick}
					/>
					{lastCongratulated && (
						<Stack paddingTop="xs">
							<span style={{ fontSize: 12, color: '#888' }}>
								Congratulated: {lastCongratulated}
							</span>
						</Stack>
					)}
					{lastClicked && (
						<Stack paddingTop="xs">
							<span style={{ fontSize: 12, color: '#888' }}>
								Clicked: {lastClicked}
							</span>
						</Stack>
					)}
				</Stack>
			</ShowcaseSection>

			{/* Custom visibility */}
			<ShowcaseSection
				title="Custom Visibility Options"
				description="Toggle showDetails, showDate, showYears, showNextUpBadge, and highlightFirst independently for a compact side-panel layout."
				code={aniversariesCodeSamples.customOptions}
			>
				<Stack style={{ maxWidth: 640 }}>
					<Aniversaries
						items={sampleAniversaryItems}
						title="Work Anniversaries"
						showDetails={false}
						showDate={false}
						showYears={false}
						showNextUpBadge={false}
						highlightFirst={false}
					/>
				</Stack>
			</ShowcaseSection>

			{/* Loading state */}
			<ShowcaseSection
				title="Loading State"
				description="Set loading={true} while fetching data to display a spinner in place of the list."
				code={aniversariesCodeSamples.loading}
			>
				<Stack style={{ maxWidth: 640 }}>
					<Aniversaries
						items={[]}
						title="Work Anniversaries"
						loading
					/>
				</Stack>
			</ShowcaseSection>

			{/* Empty state */}
			<ShowcaseSection
				title="Empty State"
				description="When items is empty and loading is false, the emptyMessage is displayed."
				code={aniversariesCodeSamples.empty}
			>
				<Stack style={{ maxWidth: 640 }}>
					<Aniversaries
						items={[]}
						title="Work Anniversaries"
						emptyMessage="No upcoming work anniversaries."
					/>
				</Stack>
			</ShowcaseSection>
		</Stack>
	);
};
