import { Injectable } from '@nestjs/common';

@Injectable()
export class OccasionsService {
  private readonly occasions = [
    { id: 'romantic-dinner', name: 'Romantic Date Night', type: 'romantic-dinner', prepTime: 45, difficulty: 'medium', guestRange: [2, 2], popularityScore: 98 },
    { id: 'korean-bbq', name: 'Korean BBQ Night', type: 'korean-bbq', prepTime: 30, difficulty: 'easy', guestRange: [4, 8], popularityScore: 95 },
    { id: 'italian-luxury', name: 'Luxury Italian Dinner', type: 'italian-luxury', prepTime: 60, difficulty: 'hard', guestRange: [4, 6], popularityScore: 92 },
    { id: 'luxury-brunch', name: 'Luxury Weekend Brunch', type: 'luxury-brunch', prepTime: 25, difficulty: 'easy', guestRange: [2, 6], popularityScore: 89 },
    { id: 'rooftop-party', name: 'Rooftop Cocktail Party', type: 'rooftop-party', prepTime: 40, difficulty: 'medium', guestRange: [8, 20], popularityScore: 91 },
    { id: 'bengali-feast', name: 'Bengali Traditional Feast', type: 'bengali-feast', prepTime: 90, difficulty: 'hard', guestRange: [6, 12], popularityScore: 87 },
  ];

  findAll(filter?: { difficulty?: string; cuisine?: string }) {
    let list = [...this.occasions];
    if (filter?.difficulty) list = list.filter((o) => o.difficulty === filter.difficulty);
    return list.sort((a, b) => b.popularityScore - a.popularityScore);
  }

  findById(id: string) {
    return this.occasions.find((o) => o.id === id) ?? null;
  }

  findTrending() {
    return this.occasions.filter((o) => o.popularityScore >= 90);
  }
}
