/*     Feedback Showcase — Code Samples     */

export const renderSpinnerCode = `import { RenderSpinner } from '@spteck/spfx-react-controls';

<RenderSpinner size="large" label="Loading data..." />
<RenderSpinner size="small" label="Please wait" labelPosition="below" />
<RenderSpinner size="extra-small" />`;

export const showErrorCode = `import { ShowError } from '@spteck/spfx-react-controls';

<ShowError
  message="Failed to load user data. Please try again later."
  title="Error"
/>`;

export const showMessageCode = `import { ShowMessage, EMessageType } from '@spteck/spfx-react-controls';

<ShowMessage messageType={EMessageType.INFO} message="Deployment completed successfully." />
<ShowMessage messageType={EMessageType.SUCCESS} message="Your API key expires in 3 days." />
<ShowMessage messageType={EMessageType.ERROR} message="Connection to the server was lost." />`;

export const feedbackSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  Stack,
  RenderSpinner,
  ShowMessage,
  ShowError,
  EMessageType,
} from '@spteck/spfx-react-controls';

export default class StatusWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <Stack direction="vertical" gap="m">
            {isLoading && <RenderSpinner size="large" label="Loading..." />}
            {error && <ShowError error={error} />}
            {!isLoading && !error && (
              <ShowMessage
                messageType={EMessageType.SUCCESS}
                message={\`Connected to \${appContext.pageContext?.web?.title}\`}
              />
            )}
          </Stack>
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
