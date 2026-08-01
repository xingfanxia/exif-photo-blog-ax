import { generatePhotoUpdateStatus } from '@/photo/update';

jest.mock('@/app/config', () => ({
  AI_CONTENT_GENERATION_ENABLED: true,
  AI_TEXT_AUTO_GENERATED_FIELDS: ['title', 'caption', 'tags', 'semantic'],
  COLOR_SORT_ENABLED: false,
}));

describe('photo AI update status', () => {
  it('treats missing bilingual siblings as missing AI text', () => {
    const status = generatePhotoUpdateStatus({
      updatedAt: new Date(),
      title: 'English title',
      caption: 'English caption',
      tags: ['english-tag'],
      semanticDescription: 'English semantic description',
      titleZh: undefined,
      captionZh: undefined,
      tagsZh: [],
      semanticDescriptionZh: undefined,
    } as any);

    expect(status.isMissingAiTextFields)
      .toEqual(['title', 'caption', 'tags', 'semantic']);
  });
});
