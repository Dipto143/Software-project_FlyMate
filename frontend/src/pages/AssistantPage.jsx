import { Box } from '@mui/material';
import { PageHeader } from '../components/UI.jsx';
import AIAssistantPanel from '../components/AIAssistantPanel.jsx';

export default function AssistantPage() {
  return (
    <Box>
      <PageHeader
        title="AI Travel Assistant"
        subtitle="Enter your budget, time and travel date — get an automatic trip plan with flights, hotels, interesting areas and layover guidance"
      />
      <AIAssistantPanel />
    </Box>
  );
}
