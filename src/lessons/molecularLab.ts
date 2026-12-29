const codons:Record<string,string>={
UUU:"F",UUC:"F",UUA:"L",UUG:"L",UCU:"S",UCC:"S",UCA:"S",UCG:"S",UAU:"Y",UAC:"Y",UAA:"*",UAG:"*",UGU:"C",UGC:"C",UGA:"*",UGG:"W",
CUU:"L",CUC:"L",CUA:"L",CUG:"L",CCU:"P",CCC:"P",CCA:"P",CCG:"P",CAU:"H",CAC:"H",CAA:"Q",CAG:"Q",CGU:"R",CGC:"R",CGA:"R",CGG:"R",
AUU:"I",AUC:"I",AUA:"I",AUG:"M",ACU:"T",ACC:"T",ACA:"T",ACG:"T",AAU:"N",AAC:"N",AAA:"K",AAG:"K",AGU:"S",AGC:"S",AGA:"R",AGG:"R",
GUU:"V",GUC:"V",GUA:"V",GUG:"V",GCU:"A",GCC:"A",GCA:"A",GCG:"A",GAU:"D",GAC:"D",GAA:"E",GAG:"E",GGU:"G",GGC:"G",GGA:"G",GGG:"G"
};
export type Translation={rna:string;codons:string[];aminoAcids:string[];protein:string;stopped:boolean};
export function normalizeDna(input:string):string{const s=input.toUpperCase().replace(/\s/g,"");if(!s||!/^[ACGT]+$/.test(s))throw new Error("DNA sequence must contain only A, C, G, and T.");if(s.length%3!==0)throw new Error("For this coding-sequence exercise, length must be a multiple of three.");return s;}
export function complementDna(input:string):string{return normalizeDna(input).split("").map(x=>({A:"T",T:"A",C:"G",G:"C"}[x] as string)).join("");}
export function transcribeCodingDna(input:string):string{return normalizeDna(input).replace(/T/g,"U");}
export function translateCodingDna(input:string):Translation{
 const rna=transcribeCodingDna(input),triplets=rna.match(/.{3}/g)||[],aminoAcids:string[]=[];let stopped=false;
 for(const codon of triplets){const aa=codons[codon];if(!aa)throw new Error("Unknown codon: "+codon);if(aa==="*"){stopped=true;break;}aminoAcids.push(aa);}
 return {rna,codons:triplets,aminoAcids,protein:aminoAcids.join("-"),stopped};
}
export function substituteBase(input:string,position:number,replacement:"A"|"C"|"G"|"T"):string{
 const s=normalizeDna(input);if(!Number.isInteger(position)||position<1||position>s.length)throw new Error("Mutation position is outside the sequence.");
 return s.slice(0,position-1)+replacement+s.slice(position);
}
