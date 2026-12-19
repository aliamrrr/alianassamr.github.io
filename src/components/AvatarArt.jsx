import { asset } from '../utils/asset';
export const cast = [
  ['bab-mansour', 'Bab Mansour', 'The gates of Meknès, my hometown.', 'about'],
  ['croissant', 'Beurre salé', 'A Sunday morning in Nantes, France.', 'about'],
  ['panenka', 'Panenka', 'Computer vision for the Belgian national team.', 'work/rbfa'],
  ['hackathon', 'Last commit', 'A hackathon, three minutes before the demo.', 'fun'],
  ['ali', 'Ali', 'Ali Anass Amradouch, AI engineer.', 'about'],
  ['atay', 'Atay', 'Moroccan mint tea. Always poured from high up.', 'contact'],
  ['ai', 'AI', 'I evaluate LLMs, monitor AI platforms and automate business workflows.', 'work'],
  ['dima-maroc', 'Dima Maroc', 'You can hear me cheering for Morocco.', 'about'],
  ['taible', 'Taible', 'Describe a football drill and watch it play out.', 'work/taible'],
  ['sma3ni', 'Sma3ni', 'Voice notes in Moroccan Darija for public services.', 'work/sma3ni'],
  ['next-radio', 'Next Radio', 'An AI radio station built at the Paris AI Hackathon.', 'fun'],
  ['alillm', 'AliLLM', 'My conversational double, right here on this site.', 'chat'],
  ['bab-pixel', 'Bab Pixel', 'Zellige, crenellations and a tiny green smile.', 'about'],
  ['croissant-pixel', 'Pur beurre', 'A pixel pastry for my adopted city.', 'about'],
  ['catchball', 'CatchBall', 'A humanoid robot learning how to catch.', 'work/catchball'],
  ['hack-pixel', 'Demo mode', 'One more bug before the deadline.', 'fun'],
];
export const svg = (slug) => asset('/avatars/' + slug + '.svg');
export function Face({ id, alt = '', ...props }) {
  return <img alt={alt} draggable="false" className="avatar-img" src={svg(id)} {...props} />;
}
