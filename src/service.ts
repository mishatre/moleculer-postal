import { Context, Service } from "moleculer";
import { action, service } from "moldecor";
import { parser, expand, ParsedComponent } from "postal-napi";
import { iso31661, ISO31661AssignedEntry } from 'iso-3166';
import { altNames } from "./alt_names.js";

type TParseExtractParams = {
  address: string;
};

type TCoutryParams = {
  country: string
};

@service({
  name: "postal",
})
export default class PostalService extends Service {

  @action({
    name: "parse",
    params: {
      address: "string|trim|required",
    },
    cache: {
      enabled: true
    }
  })
  protected async parse(ctx: Context<TParseExtractParams>) {
    const result = parser.parse_address(ctx.params.address);
    return result;
  }

  @action({
    name: "expand",
    params: {
      address: "string|trim|required",
    },
  })
  protected async expand(ctx: Context<TParseExtractParams>) {
    const result = expand.expand_address(ctx.params.address);
    return result;
  }

  @action({
    name: 'parse.country',
    params: {
      address: 'string'
    },
    cache: {
      enabled: true
    }
  })
  protected async parseCountry(ctx: Context<TParseExtractParams>) {
    const addressParts = await this.actions.parse(ctx.params) as ParsedComponent[];

    const country = addressParts.find((v) => v.component === 'country')?.value?.toUpperCase()?.trim();
    if (!country) {
      return undefined;
    }

    return await ctx.call('postal.getCountryInfo', { country });

  }

  @action({
    name: 'getCountryInfo',
    params: {
      country: 'string|trim|required'
    },
    cache: {
      enabled: true
    }
  })
  protected async getCountryInfo(ctx: Context<TCoutryParams>) {

    const country = ctx.params.country.toUpperCase().replace(/[\p{P}\p{S}]+$/gu, "");

    const result: [number, ISO31661AssignedEntry][] = [];
    for (const info of iso31661) {
      const order = info.name === country ? 100 : (info.alpha3 === country || info.alpha2 === country) ? 10 : 0;
      if (order > 0) {
        result.push([order,info]);
      }
    }
    const sorted = result.toSorted((a,b) => a[0] - b[0]);
    if (sorted.length > 0) {
      return sorted[0][1];
    }

    return altNames[country];

  }


}
