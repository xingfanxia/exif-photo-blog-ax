import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import AdminPhotosTable from '@/admin/AdminPhotosTable';

jest.mock('@/app/AppState', () => ({
  useAppState: () => ({ invalidateSwr: jest.fn() }),
}));

jest.mock('@/photo/PhotoSmall', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('@/photo/PhotoDate', () => ({
  __esModule: true,
  default: ({ dateType }: { dateType: string }) =>
    <div data-testid="photo-date-type">{dateType}</div>,
}));

jest.mock('@/admin/AdminTable', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

jest.mock('@/admin/EditButton', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('@/admin/AdminPhotoMenu', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('@/admin/PhotoSyncButton', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('@/photo/color/SyncColorButton', () => ({
  __esModule: true,
  default: () => <div />,
}));

describe('AdminPhotosTable dates', () => {
  it('shows the EXIF capture time by default', () => {
    render(<AdminPhotosTable
      photos={[{
        id: 'photo-1',
        url: 'https://photos.example/photo.jpg',
        title: 'Photo',
        hidden: false,
        priorityOrder: null,
      } as any]}
      hasAiTextGeneration
    />);

    expect(screen.getByTestId('photo-date-type').textContent)
      .toBe('takenAt');
  });
});
