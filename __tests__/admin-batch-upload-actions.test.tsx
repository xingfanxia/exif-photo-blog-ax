import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ReactNode, useState } from 'react';
import AdminBatchUploadActions from '@/admin/AdminBatchUploadActions';
import type { UrlAddStatus } from '@/admin/AdminUploadsClient';

const push = jest.fn();
const refresh = jest.fn();
const mockAddUploadsAction = jest.fn();
const mockReadStreamableValue = jest.fn();

jest.mock('@/photo/actions', () => ({
  addUploadsAction: (...args: unknown[]) => mockAddUploadsAction(...args),
}));

jest.mock('@ai-sdk/rsc', () => ({
  readStreamableValue: (...args: unknown[]) =>
    mockReadStreamableValue(...args),
}), { virtual: true });

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh }),
}));

jest.mock('@/utility/sleep', () => ({
  __esModule: true,
  default: () => Promise.resolve(),
}));

jest.mock('@/app/AppState', () => ({
  useAppState: () => ({}),
}));

jest.mock('@/components/Container', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

jest.mock('@/components/ErrorNote', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) =>
    <div role="alert">{String(children)}</div>,
}));

jest.mock('@/components/FieldsetWithStatus', () => ({
  __esModule: true,
  default: ({ label }: { label: string }) => <span>{label}</span>,
}));

jest.mock('@/components/primitives/ProgressButton', () => ({
  __esModule: true,
  default: ({
    children,
    disabled,
    onClick,
  }: {
    children: ReactNode
    disabled?: boolean
    onClick?: () => void
  }) => <button disabled={disabled} onClick={onClick}>{children}</button>,
}));

jest.mock('@/admin/DeleteUploadButton', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) =>
    <button>{children}</button>,
}));

const urls = [
  'https://photos.example/upload-one.jpg',
  'https://photos.example/upload-two.jpg',
];

function Harness() {
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [, setUrlAddStatuses] = useState<UrlAddStatus[]>(urls.map(url => ({
    url,
    fileName: url.split('/').at(-1) ?? '',
  })));

  return (
    <AdminBatchUploadActions
      uploadUrls={urls}
      uploadTitles={['', '']}
      uniqueAlbums={[]}
      uniqueTags={[]}
      isAdding={isAdding}
      setIsAdding={setIsAdding}
      setUrlAddStatuses={setUrlAddStatuses}
      isDeleting={isDeleting}
      setIsDeleting={setIsDeleting}
    />
  );
}

describe('AdminBatchUploadActions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    mockAddUploadsAction.mockResolvedValue({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not report completion when the upload stream fails', async () => {
    mockReadStreamableValue.mockImplementation(async function* () {
      throw new Error('storage read failed');
    });

    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Add All Uploads' }));

    await waitFor(() => expect(
      screen.getByRole('button', { name: 'Try Again' }),
    ).not.toBeNull());
    expect(screen.getByRole('alert').textContent)
      .toContain('storage read failed');
    expect(push).not.toHaveBeenCalled();
  });

  it('does not report completion when a stream ends without adding every url',
    async () => {
      mockReadStreamableValue.mockImplementation(async function* () {
        yield {
          url: urls[0],
          status: 'added' as const,
          statusMessage: 'Added',
          progress: 1,
        };
      });

      render(<Harness />);
      fireEvent.click(screen.getByRole('button', { name: 'Add All Uploads' }));

      await waitFor(() => expect(
        screen.getByRole('button', { name: 'Try Again' }),
      ).not.toBeNull());
    });

  it('reports completion only after every url emits an added status',
    async () => {
      mockReadStreamableValue.mockImplementation(async function* () {
        for (const url of urls) {
          yield {
            url,
            status: 'added' as const,
            statusMessage: 'Added',
            progress: 1,
          };
        }
      });

      render(<Harness />);
      fireEvent.click(screen.getByRole('button', { name: 'Add All Uploads' }));

      await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/photos'));
      expect(refresh).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Complete' })).not.toBeNull();
    });
});
