# Ticket Drawer Nav

A floating top-right navigation trigger inspired by [pensatori-irrazionali.com](https://pensatori-irrazionali.com) that opens a dark translucent menu drawer with inward-scooped ticket corners, paired with a collapsible stack of news ticket cards.

## Dependencies

- `gsap`

## Usage

```tsx
import TicketDrawerNav from '@/components/nav/ticket-drawer-nav';

export default function Header() {
  return <TicketDrawerNav activeLabel="Home" />;
}
```
