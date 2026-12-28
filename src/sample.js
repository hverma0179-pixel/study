export const sample = {
  id:'sample', name:'Real Numbers · Sample', grade:'10', board:'CBSE', subject:'Mathematics',
  status:'ready', engine:'sample', total:2, done:2, createdAt:'2026-01-01T00:00:00.000Z',
  topics:[
    {id:'s1',title:'Euclid’s division lemma',page:1,bullets:[
      'For positive integers a and b, a = bq + r, where 0 ≤ r < b.',
      'The quotient q and remainder r are unique for a given a and b.',
      'Repeated division can be used to find the HCF of two positive integers.'
    ],questions:[
      {id:'q1',question:'In a = bq + r, what is the allowed range of r?',options:['0 ≤ r < b','0 < r ≤ b','r ≥ b','r < 0'],answer:0,explanation:'The remainder is non-negative and smaller than the divisor.'},
      {id:'q2',question:'What is the remainder when 17 is divided by 5?',options:['3','2','5','1'],answer:1,explanation:'17 = 5 × 3 + 2.'}
    ]},
    {id:'s2',title:'Fundamental theorem of arithmetic',page:2,bullets:[
      'Every integer greater than 1 is prime or can be expressed as a product of primes.',
      'The prime factorisation is unique apart from the order of factors.',
      'For two positive integers, HCF × LCM equals their product.'
    ],questions:[
      {id:'q3',question:'Which is the prime factorisation of 18?',options:['2 × 3²','2 × 9','6 × 3','3 × 6²'],answer:0,explanation:'18 = 2 × 3 × 3, and both 2 and 3 are prime.'},
      {id:'q4',question:'The prime factorisation of an integer is unique except for what?',options:['The order of factors','The number of factors','The value of the integer','The primes used'],answer:0,explanation:'Changing the order does not change the product.'}
    ]},
    {id:'s3',title:'Terminating decimals',page:2,bullets:[
      'A rational number p/q in lowest terms has a terminating decimal expansion if q = 2ᵐ5ⁿ for non-negative integers m and n.',
      'A denominator with another prime factor gives a non-terminating recurring decimal expansion.'
    ],questions:[
      {id:'q5',question:'Which fraction has a terminating decimal expansion?',options:['1/3','1/7','3/8','2/9'],answer:2,explanation:'8 = 2³, so 3/8 terminates.'},
      {id:'q6',question:'Which prime factors can appear in the reduced denominator of a terminating decimal?',options:['2 and 5','3 and 7','2 and 3 only','Any primes'],answer:0,explanation:'Only factors 2 and 5 are allowed.'}
    ]}
  ]
};
