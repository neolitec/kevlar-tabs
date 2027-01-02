import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tab from '../Tab'
import TabList from '../TabList'
import TabPanel from '../TabPanel'
import Tabs from '../Tabs'

function tabs(labels: string[], selected?: number) {
  return (
    <Tabs selected={selected}>
      <TabList>
        {labels.map((label) => (
          <Tab key={label}>{label}</Tab>
        ))}
      </TabList>
      {labels.map((label) => (
        <TabPanel key={label}>{label} content</TabPanel>
      ))}
    </Tabs>
  )
}

function expectSelected(label: string) {
  expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(label)
  expect(screen.getByRole('tabpanel')).toHaveTextContent(label + ' content')
}

it('keeps the selected tab when adding and removing siblings', async () => {
  const { rerender } = render(tabs(['A', 'B']))
  await userEvent.click(screen.getByRole('tab', { name: 'B' }))
  rerender(tabs(['A', 'B', 'C']))
  expectSelected('B')
  rerender(tabs(['A', 'B']))
  expectSelected('B')
  rerender(tabs(['C', 'A', 'B']))
  expectSelected('B')
})

it('tracks named tabs even when their positions change', async () => {
  const namedTabs = (first: string, second: string) => (
    <Tabs>
      <TabList>
        <Tab name={first}>{first}</Tab>
        <Tab name={second}>{second}</Tab>
      </TabList>
      <TabPanel>{first} content</TabPanel>
      <TabPanel>{second} content</TabPanel>
    </Tabs>
  )
  const { rerender } = render(namedTabs('A', 'B'))
  await userEvent.click(screen.getByRole('tab', { name: 'B' }))
  rerender(namedTabs('B', 'A'))
  expectSelected('B')
  rerender(namedTabs('A', 'B'))
  expectSelected('B')
})

it('falls back when the selected tab disappears', async () => {
  const { rerender } = render(tabs(['A', 'B', 'C']))
  await userEvent.click(screen.getByRole('tab', { name: 'B' }))
  rerender(tabs(['A', 'C']))
  expectSelected('A')
})

it('still respects a controlled index when the list changes', () => {
  const { rerender } = render(tabs(['A', 'B'], 1))
  rerender(tabs(['C', 'A', 'B'], 1))
  expectSelected('A')
})
