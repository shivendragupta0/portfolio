import Site from '../components/Site';
import { getContent } from '../lib/store';

export default async function Home() {
  return <Site content={await getContent()} />;
}
