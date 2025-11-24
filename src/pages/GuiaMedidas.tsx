import { PageLayout } from '@/components/layout/PageLayout';

const GuiaMedidas = () => {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Guia de Medidas</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Encontre o tamanho perfeito para você
          </p>
        </div>
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-card p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Como Medir Corretamente</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Bust/Seios</h3>
                <p className="text-sm text-muted-foreground">
                  Meça na parte mais volumosa do busto, mantendo a fita métrica paralela ao chão.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Cintura</h3>
                <p className="text-sm text-muted-foreground">
                  Meça na parte mais estreita do tronco, geralmente acima do umbigo.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Quadril</h3>
                <p className="text-sm text-muted-foreground">
                  Meça na parte mais larga dos quadris, cerca de 20cm abaixo da cintura.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Comprimento</h3>
                <p className="text-sm text-muted-foreground">
                  Para vestidos, meça do ombro até o comprimento desejado.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Guia Visual</h3>
            <img 
              src="/md-salman-tWOz2_EK5EQ-unsplash.jpg" 
              alt="Guia de como tirar medidas"
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
            <p className="text-sm text-muted-foreground">
              Use uma fita métrica flexível e peça ajuda para garantir medidas precisas.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-border">
            <thead>
              <tr className="bg-muted">
                <th className="border border-border p-3">Tamanho</th>
                <th className="border border-border p-3">Busto (cm)</th>
                <th className="border border-border p-3">Cintura (cm)</th>
                <th className="border border-border p-3">Quadril (cm)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-border p-3">44</td><td className="border border-border p-3">96-100</td><td className="border border-border p-3">80-84</td><td className="border border-border p-3">104-108</td></tr>
              <tr><td className="border border-border p-3">46</td><td className="border border-border p-3">100-104</td><td className="border border-border p-3">84-88</td><td className="border border-border p-3">108-112</td></tr>
              <tr><td className="border border-border p-3">48</td><td className="border border-border p-3">104-108</td><td className="border border-border p-3">88-92</td><td className="border border-border p-3">112-116</td></tr>
              <tr><td className="border border-border p-3">50</td><td className="border border-border p-3">108-112</td><td className="border border-border p-3">92-96</td><td className="border border-border p-3">116-120</td></tr>
              <tr><td className="border border-border p-3">52</td><td className="border border-border p-3">112-116</td><td className="border border-border p-3">96-100</td><td className="border border-border p-3">120-124</td></tr>
              <tr><td className="border border-border p-3">54</td><td className="border border-border p-3">116-120</td><td className="border border-border p-3">100-104</td><td className="border border-border p-3">124-128</td></tr>
              <tr><td className="border border-border p-3">56</td><td className="border border-border p-3">120-124</td><td className="border border-border p-3">104-108</td><td className="border border-border p-3">128-132</td></tr>
              <tr><td className="border border-border p-3">58</td><td className="border border-border p-3">124-128</td><td className="border border-border p-3">108-112</td><td className="border border-border p-3">132-136</td></tr>
              <tr><td className="border border-border p-3">60</td><td className="border border-border p-3">128-132</td><td className="border border-border p-3">112-116</td><td className="border border-border p-3">136-140</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
};

export default GuiaMedidas;
