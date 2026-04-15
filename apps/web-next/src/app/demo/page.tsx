import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';

export default function DemoPage() {
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <h1>UI Components Demo (Neo Brutalism)</h1>
      
      <section>
        <h2>Buttons</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section>
        <h2>Badges</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="info">Info</Badge>
        </div>
      </section>

      <section>
        <h2>Inputs & Select</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
          <Input label="Username" placeholder="Enter username..." />
          <Input 
            label="Email" 
            placeholder="fathi@example.com" 
            icon={<span className="material-symbols-outlined">mail</span>} 
          />
          <Input 
            label="Password" 
            type="password" 
            error="Password must be at least 8 characters" 
          />
          <Select 
            label="Role" 
            options={[
              { label: 'Admin', value: 'admin' },
              { label: 'User', value: 'user' }
            ]} 
          />
        </div>
      </section>

      <section>
        <h2>Cards</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Card color="white" interactive>
            <h3>White Card</h3>
            <p>This is an interactive card.</p>
          </Card>
          <Card color="pink" interactive>
            <h3>Pink Card</h3>
            <p>This is an interactive card.</p>
          </Card>
          <Card color="yellow" interactive>
            <h3>Yellow Card</h3>
            <p>This is an interactive card.</p>
          </Card>
          <Card color="blue" interactive>
            <h3>Blue Card</h3>
            <p>This is an interactive card.</p>
          </Card>
          <Card color="green" interactive>
            <h3>Green Card</h3>
            <p>This is an interactive card.</p>
          </Card>
          <Card color="orange">
            <h3>Orange Card</h3>
            <p>This is a non-interactive card.</p>
          </Card>
        </div>
      </section>
    </div>
  );
}
